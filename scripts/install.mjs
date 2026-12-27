#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import {
  accessSync,
  constants,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, delimiter, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HELP_FLAGS = new Set(["--help", "-h"]);
const MIN_ACP_AGY_VERSION = [1, 5, 1];
// First Scout release whose `scout mcp` bridges to the shared local server and
// that ships `scout version --drift` and `scout deliver`.
const MIN_EVERGREEN_SCOUT_VERSION = [0, 11, 3];
// Antigravity reads user-level config from any of these folders under ~/.gemini.
const GEMINI_CONFIG_DIRS = ["config", "antigravity-cli", "antigravity"];
const SCOUT_MCP_SERVER_NAMES = ["scout", "scout-local"];
const LEGACY_PLUGIN_NAME = "scout-antigravity";
const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_PLUGIN_SOURCE = resolve(SCRIPT_DIR, "..", "plugins", "scout");

export const RECOMMENDED_ALLOW_RULES = [
  "mcp(scout/*)",
  "command(scout)",
  "read_file(~/.openscout)",
  "read_file(~/.local/state/openscout)",
  "read_url(127.0.0.1)",
  "read_url(localhost)",
  "execute_url(127.0.0.1)",
  "execute_url(localhost)",
];

export function isExecutable(filePath) {
  if (!filePath) {
    return false;
  }

  try {
    accessSync(filePath, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

export function resolveExecutablesFromSearchPath(names, env = process.env, home = homedir()) {
  const pathEntries = (env.PATH ?? "").split(delimiter).filter(Boolean);
  const commonDirectories = [
    join(home, ".local", "bin"),
    join(home, ".bun", "bin"),
    "/opt/homebrew/bin",
    "/usr/local/bin",
  ];
  const seen = new Set();
  const matches = [];

  for (const directory of [...pathEntries, ...commonDirectories]) {
    for (const name of names) {
      const candidate = join(directory, name);
      if (!seen.has(candidate) && isExecutable(candidate)) {
        seen.add(candidate);
        matches.push(candidate);
      }
    }
  }

  return matches;
}

export function resolveExecutableFromSearchPath(names, env = process.env, home = homedir()) {
  return resolveExecutablesFromSearchPath(names, env, home)[0] ?? null;
}

export function canRunExecutable(filePath, args = ["--help"], env = process.env) {
  const result = spawnSync(filePath, args, {
    env,
    encoding: "utf8",
    stdio: "pipe",
    timeout: 5000,
  });

  return !result.error && result.status === 0;
}

export function parseSemver(raw) {
  if (typeof raw !== "string") {
    return null;
  }
  const match = raw.match(/(\d+)\.(\d+)\.(\d+)/);
  if (!match) {
    return null;
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function compareSemver(left, right) {
  for (let index = 0; index < 3; index += 1) {
    const diff = (left[index] ?? 0) - (right[index] ?? 0);
    if (diff !== 0) {
      return diff;
    }
  }
  return 0;
}

export function isAcpVersionSupported(versionText) {
  const parsed = parseSemver(versionText);
  if (!parsed) {
    return false;
  }
  return compareSemver(parsed, MIN_ACP_AGY_VERSION) >= 0;
}

export function isEvergreenScoutVersion(versionText) {
  const parsed = parseSemver(versionText);
  if (!parsed) {
    return false;
  }
  return compareSemver(parsed, MIN_EVERGREEN_SCOUT_VERSION) >= 0;
}

export function readCommandVersion(filePath, env = process.env) {
  if (!filePath) {
    return null;
  }
  const result = spawnSync(filePath, ["--version"], {
    env,
    encoding: "utf8",
    stdio: "pipe",
    timeout: 5000,
  });
  if (result.error || result.status !== 0) {
    return null;
  }
  const combined = `${result.stdout ?? ""}\n${result.stderr ?? ""}`.trim();
  return combined.split(/\r?\n/)[0]?.trim() || null;
}

export function resolveScoutLaunch(env = process.env, home = homedir(), runner = canRunExecutable) {
  const explicitCandidates = [
    env.OPENSCOUT_CLI_BIN,
    env.SCOUT_CLI_BIN,
    env.OPENSCOUT_SCOUT_BIN,
    env.SCOUT_BIN,
  ];

  for (const candidate of explicitCandidates) {
    if (isExecutable(candidate)) {
      if (!runner(candidate, ["--help"], env)) {
        throw new Error(
          `Configured Scout CLI ${candidate} failed to start. ` +
            "Set OPENSCOUT_CLI_BIN to a working @openscout/scout install.",
        );
      }
      return { command: candidate, args: ["mcp"] };
    }
  }

  for (const scout of resolveExecutablesFromSearchPath(["scout"], env, home)) {
    if (runner(scout, ["--help"], env)) {
      return { command: scout, args: ["mcp"] };
    }
  }

  const bunx = resolveExecutableFromSearchPath(["bunx"], env, home);
  if (bunx) {
    return { command: bunx, args: ["@openscout/scout", "mcp"] };
  }

  return { command: "scout", args: ["mcp"] };
}

export function readJsonFile(filePath) {
  if (!existsSync(filePath)) {
    return null;
  }

  const raw = readFileSync(filePath, "utf8").trim();
  if (!raw) {
    return {};
  }

  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${filePath} must contain a JSON object.`);
  }

  return parsed;
}

export function getGlobalMcpConfigPath(home = homedir()) {
  return join(home, ".gemini", "config", "mcp_config.json");
}

function readUserMcpServers(filePath) {
  let parsed = null;
  try {
    parsed = readJsonFile(filePath);
  } catch (error) {
    if (error && (error.code === "EPERM" || error.code === "EACCES")) {
      return {};
    }
    throw error;
  }
  if (!parsed || !parsed.mcpServers || typeof parsed.mcpServers !== "object") {
    return {};
  }
  return parsed.mcpServers;
}

/**
 * Every user-level Scout MCP entry Antigravity can load. `scout setup
 * antigravity` and `scout mcp install --host antigravity` write here, so a
 * plugin `mcp_config.json` next to one of these registers Scout twice.
 */
export function findGlobalScoutMcpEntries(home = homedir()) {
  const entries = [];
  for (const dir of GEMINI_CONFIG_DIRS) {
    const path = join(home, ".gemini", dir, "mcp_config.json");
    const servers = readUserMcpServers(path);
    for (const name of SCOUT_MCP_SERVER_NAMES) {
      const server = servers[name];
      if (!server || typeof server !== "object") {
        continue;
      }
      entries.push({
        name,
        path,
        disabled: server.disabled === true || server.enabled === false,
      });
    }
  }
  return entries;
}

export function hasGlobalScoutMcp(home = homedir()) {
  return findGlobalScoutMcpEntries(home).length > 0;
}

/** Installs of the retired `scout-antigravity` plugin, replaced by `scout`. */
export function findLegacyPluginDirs(home = homedir()) {
  return GEMINI_CONFIG_DIRS
    .map((dir) => join(home, ".gemini", dir, "plugins", LEGACY_PLUGIN_NAME))
    .filter((dir) => existsSync(dir));
}

export function getPluginInstallDir(options = {}) {
  const home = options.home ?? homedir();
  if (options.scope === "project" && options.projectPath) {
    return join(resolve(options.projectPath), ".agents", "plugins", "scout");
  }
  return join(home, ".gemini", "config", "plugins", "scout");
}

const DEFAULT_MCP_PROFILE = "default,chat,routing,operator,apps,tasks";
const HOSTED_CHAT_MCP_URL = "https://chat.openscout.app/mcp";

export function buildPluginMcpConfig(launch) {
  return {
    mcpServers: {
      scout: {
        command: launch.command,
        args: launch.args,
        env: {
          OPENSCOUT_MCP_PROFILE: DEFAULT_MCP_PROFILE,
        },
      },
      "scout-chat-hosted": {
        url: HOSTED_CHAT_MCP_URL,
      },
    },
  };
}

function formatJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function parseArgs(args) {
  const parsed = {
    dryRun: false,
    doctor: false,
    json: false,
    keepPluginMcp: false,
    scope: "global",
    projectPath: null,
  };

  for (let index = 0; index < args.length; index += 1) {
    const current = args[index] ?? "";
    if (!current || HELP_FLAGS.has(current)) {
      continue;
    }

    if (current === "--dry-run") {
      parsed.dryRun = true;
      continue;
    }

    if (current === "--doctor") {
      parsed.doctor = true;
      continue;
    }

    if (current === "--json") {
      parsed.json = true;
      continue;
    }

    if (current === "--keep-plugin-mcp") {
      parsed.keepPluginMcp = true;
      continue;
    }

    if (current === "--global") {
      parsed.scope = "global";
      parsed.projectPath = null;
      continue;
    }

    if (current === "--project") {
      const value = args[index + 1];
      if (!value) {
        throw new Error("missing value for --project");
      }
      parsed.scope = "project";
      parsed.projectPath = value;
      index += 1;
      continue;
    }

    if (current.startsWith("--project=")) {
      parsed.scope = "project";
      parsed.projectPath = current.slice("--project=".length);
      continue;
    }

    throw new Error(`unexpected argument: ${current}`);
  }

  return parsed;
}

export function installAntigravityScout(options = {}) {
  const home = options.home ?? homedir();
  const env = options.env ?? process.env;
  const sourceDir = resolve(options.sourceDir ?? DEFAULT_PLUGIN_SOURCE);
  const targetDir = getPluginInstallDir({
    scope: options.scope ?? "global",
    projectPath: options.projectPath ?? null,
    home,
  });

  if (!existsSync(join(sourceDir, "plugin.json"))) {
    throw new Error(`Scout plugin source is missing plugin.json: ${sourceDir}`);
  }

  const globalMcpEntries = findGlobalScoutMcpEntries(home);
  const globalMcpHasScout = globalMcpEntries.length > 0;
  const globalMcpPath = globalMcpEntries[0]?.path ?? null;
  const writePluginMcp = Boolean(options.keepPluginMcp) || !globalMcpHasScout;
  const launch = writePluginMcp
    ? (options.launch ?? resolveScoutLaunch(env, home))
    : null;
  const pluginMcpPath = join(targetDir, "mcp_config.json");

  if (options.dryRun) {
    return {
      status: "would_install",
      sourceDir,
      targetDir,
      globalMcpHasScout,
      globalMcpPath,
      writePluginMcp,
      launch,
      detail: writePluginMcp
        ? `Would install Scout plugin to ${targetDir} with mcp_config.json (${launch.command} ${launch.args.join(" ")}).`
        : `Would install Scout plugin to ${targetDir} without mcp_config.json (${globalMcpPath} already declares Scout MCP).`,
    };
  }

  mkdirSync(dirname(targetDir), { recursive: true });
  cpSync(sourceDir, targetDir, { recursive: true, force: true });

  if (writePluginMcp) {
    writeFileSync(pluginMcpPath, formatJson(buildPluginMcpConfig(launch)));
  } else if (existsSync(pluginMcpPath)) {
    unlinkSync(pluginMcpPath);
  }

  return {
    status: "installed",
    sourceDir,
    targetDir,
    globalMcpHasScout,
    globalMcpPath,
    writePluginMcp,
    launch,
    detail: writePluginMcp
      ? `Installed Scout plugin to ${targetDir} (MCP: ${launch.command} ${launch.args.join(" ")}).`
      : `Installed Scout plugin to ${targetDir} (kept the Scout MCP entry in ${globalMcpPath}).`,
  };
}

export function runDoctor(options = {}) {
  const home = options.home ?? homedir();
  const env = options.env ?? process.env;
  const resolveBin = options.resolveBin ?? ((names) => resolveExecutableFromSearchPath(names, env, home));
  const readVersion = options.readVersion ?? ((bin) => readCommandVersion(bin, env));

  const agyBin = resolveBin(["agy"]);
  const agyVersion = agyBin ? readVersion(agyBin) : null;
  const agyAcpReady = isAcpVersionSupported(agyVersion);

  const scoutBin = resolveBin(["scout"]);
  const scoutVersion = scoutBin ? readVersion(scoutBin) : null;

  const bunBin = resolveBin(["bun"]);
  const bunVersion = bunBin ? readVersion(bunBin) : null;

  const pluginDir = getPluginInstallDir({ scope: "global", home });
  const pluginInstalled = existsSync(join(pluginDir, "plugin.json"));
  const pluginHasMcp = existsSync(join(pluginDir, "mcp_config.json"));
  const globalMcpEntries = findGlobalScoutMcpEntries(home);
  const activeGlobalMcp = globalMcpEntries.filter((entry) => !entry.disabled);
  const globalHasMcp = activeGlobalMcp.length > 0;
  const globalMcpPath = (activeGlobalMcp[0] ?? globalMcpEntries[0])?.path ?? null;
  // A disabled user-level entry still holds the `scout` name, so it counts.
  const duplicateMcp = pluginHasMcp && globalMcpEntries.length > 0;
  const legacyPluginDirs = findLegacyPluginDirs(home);
  const scoutEvergreen = isEvergreenScoutVersion(scoutVersion);

  const checks = [
    {
      name: "agy",
      ok: Boolean(agyBin && agyAcpReady),
      detail: !agyBin
        ? "agy CLI not found on PATH. Install Antigravity CLI 1.5.1+ for ACP support."
        : agyAcpReady
          ? `${agyBin} (${agyVersion}) — ACP ready`
          : `${agyBin} (${agyVersion ?? "unknown version"}) — upgrade to agy 1.5.1+ for ACP (agy acp --stdio)`,
    },
    {
      name: "scout",
      ok: Boolean(scoutBin),
      warn: Boolean(scoutBin) && !scoutEvergreen,
      detail: !scoutBin
        ? "scout CLI not found on PATH. Install with: bun add -g @openscout/scout && scout setup"
        : scoutEvergreen
          ? `${scoutBin} (${scoutVersion}) — evergreen MCP bridge, scout version --drift and scout deliver available`
          : `${scoutBin} (${scoutVersion ?? "unknown version"}) — run scout update for 0.11.3+ (evergreen MCP bridge, scout version --drift, scout deliver)`,
    },
    {
      name: "bun",
      ok: Boolean(bunBin),
      detail: bunBin
        ? `${bunBin}${bunVersion ? ` (${bunVersion})` : ""}`
        : "bun not found on PATH. Install Bun 1.4.4+ for OpenScout.",
    },
    {
      name: "plugin",
      ok: pluginInstalled,
      warn: pluginInstalled && legacyPluginDirs.length > 0,
      detail: !pluginInstalled
        ? `Not installed at ${pluginDir}. Run: scout setup antigravity --plugin`
        : legacyPluginDirs.length > 0
          ? `Installed at ${pluginDir}. Remove the retired ${LEGACY_PLUGIN_NAME} plugin at ${legacyPluginDirs.join(", ")} and keep only scout.`
          : `Installed at ${pluginDir}`,
    },
    {
      name: "mcp",
      ok: (globalHasMcp || pluginHasMcp) && !duplicateMcp,
      detail: duplicateMcp
        ? `Duplicate scout MCP entry in both ${globalMcpPath} and ${join(pluginDir, "mcp_config.json")}. Re-run this installer to drop the plugin copy, or remove one.`
        : globalHasMcp
          ? `Configured in global ${globalMcpPath}`
          : pluginHasMcp
            ? `Configured in plugin ${join(pluginDir, "mcp_config.json")}`
            : globalMcpEntries.length > 0
              ? `The Scout MCP entry in ${globalMcpPath} is disabled. Enable it, or remove it and re-run this installer.`
              : "No scout MCP configuration found. Re-run this installer or run scout setup antigravity.",
    },
  ];

  return {
    ok: checks.every((check) => check.ok),
    checks,
  };
}

function renderHelp() {
  return [
    "Usage: node scripts/install.mjs [--global | --project <path>] [--keep-plugin-mcp] [--dry-run] [--json]",
    "       node scripts/install.mjs --doctor [--json]",
    "",
    "Install the OpenScout plugin into Google Antigravity and verify ACP + MCP readiness.",
    "",
    "Examples:",
    "  node scripts/install.mjs --global",
    "  node scripts/install.mjs --project .",
    "  node scripts/install.mjs --global --dry-run",
    "  node scripts/install.mjs --doctor",
    "  node scripts/install.mjs --doctor --json",
    "",
    "Scout itself can install the same plugin: scout setup antigravity --plugin.",
    "After a Scout upgrade, scout version --drift lists stale surfaces and",
    "scout deliver previews the safe updates (nothing changes without --apply).",
  ].join("\n");
}

function printDoctorReport(report) {
  for (const check of report.checks) {
    const badge = !check.ok ? "[!] " : check.warn ? "[~] " : "[ok]";
    console.log(`${badge} ${check.name.padEnd(8)} ${check.detail}`);
  }
}

function main() {
  if (process.argv.slice(2).some((arg) => HELP_FLAGS.has(arg))) {
    console.log(renderHelp());
    return;
  }

  const options = parseArgs(process.argv.slice(2));

  if (options.doctor) {
    const report = runDoctor();
    if (options.json) {
      console.log(formatJson(report).trimEnd());
    } else {
      printDoctorReport(report);
    }
    if (!report.ok) {
      process.exitCode = 1;
    }
    return;
  }

  const result = installAntigravityScout(options);
  if (options.json) {
    const report = options.dryRun ? null : runDoctor();
    console.log(formatJson({ ...result, doctor: report }).trimEnd());
    return;
  }
  console.log(result.detail);

  if (options.dryRun) {
    if (result.writePluginMcp) {
      console.log("");
      console.log("Plugin mcp_config.json preview:");
      console.log(formatJson(buildPluginMcpConfig(result.launch)).trimEnd());
    }
    return;
  }

  const report = runDoctor();
  console.log("");
  console.log("Environment check:");
  printDoctorReport(report);

  console.log("");
  console.log("Recommended /permissions allow rules for zero-stop Scout coordination:");
  for (const rule of RECOMMENDED_ALLOW_RULES) {
    console.log(`  ${rule}`);
  }

  console.log("");
  console.log("After a Scout upgrade: scout version --drift lists stale surfaces; scout deliver previews the updates.");
}

const invokedPath = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : "";
if (
  import.meta.url === invokedPath ||
  basename(fileURLToPath(import.meta.url)) === basename(process.argv[1] ?? "")
) {
  main();
}
