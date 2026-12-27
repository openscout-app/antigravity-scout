import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
  DEFAULT_PLUGIN_SOURCE,
  findGlobalScoutMcpEntries,
  installAntigravityScout,
  isAcpVersionSupported,
  isEvergreenScoutVersion,
  parseArgs,
  parseSemver,
  runDoctor,
} from "./install.mjs";

function makeTempDir(prefix) {
  return mkdtempSync(join(tmpdir(), prefix));
}

test("parseSemver and isAcpVersionSupported enforce agy 1.5.1+ for ACP", () => {
  assert.deepEqual(parseSemver("agy 1.5.20"), [1, 5, 20]);
  assert.equal(isAcpVersionSupported("agy 1.5.1"), true);
  assert.equal(isAcpVersionSupported("1.5.20"), true);
  assert.equal(isAcpVersionSupported("2.0.0"), true);
  assert.equal(isAcpVersionSupported("agy 1.5.0"), false);
  assert.equal(isAcpVersionSupported("1.4.9"), false);
  assert.equal(isAcpVersionSupported(null), false);
});

test("parseArgs parses global, project, doctor, dry-run, and keep-plugin-mcp flags", () => {
  assert.deepEqual(parseArgs([]), {
    dryRun: false,
    doctor: false,
    json: false,
    keepPluginMcp: false,
    scope: "global",
    projectPath: null,
  });

  assert.deepEqual(parseArgs(["--project", "/tmp/demo", "--dry-run", "--keep-plugin-mcp"]), {
    dryRun: true,
    doctor: false,
    json: false,
    keepPluginMcp: true,
    scope: "project",
    projectPath: "/tmp/demo",
  });

  assert.deepEqual(parseArgs(["--doctor"]), {
    dryRun: false,
    doctor: true,
    json: false,
    keepPluginMcp: false,
    scope: "global",
    projectPath: null,
  });

  assert.equal(parseArgs(["--doctor", "--json"]).json, true);
});

test("global install copies plugin files and writes mcp_config.json when global config has no scout entry", () => {
  const home = makeTempDir("agy-scout-home-");
  try {
    const result = installAntigravityScout({
      home,
      sourceDir: DEFAULT_PLUGIN_SOURCE,
      launch: { command: "/usr/local/bin/scout", args: ["mcp"] },
    });

    assert.equal(result.status, "installed");
    assert.equal(result.writePluginMcp, true);
    assert.equal(existsSync(join(result.targetDir, "plugin.json")), true);
    assert.equal(existsSync(join(result.targetDir, "rules", "AGENTS.md")), true);
    assert.equal(existsSync(join(result.targetDir, "skills", "scout", "SKILL.md")), true);
    assert.equal(existsSync(join(result.targetDir, "agents", "scout-liaison.md")), true);

    const mcp = JSON.parse(readFileSync(join(result.targetDir, "mcp_config.json"), "utf8"));
    assert.deepEqual(mcp, {
      mcpServers: {
        scout: {
          command: "/usr/local/bin/scout",
          args: ["mcp"],
          env: {
            OPENSCOUT_MCP_PROFILE: "default,chat,routing,operator,apps,tasks",
          },
        },
        "scout-chat-hosted": {
          url: "https://chat.openscout.app/mcp",
        },
      },
    });
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("global install omits plugin mcp_config.json when global ~/.gemini/config/mcp_config.json already declares scout", () => {
  const home = makeTempDir("agy-scout-dedupe-");
  try {
    const configDir = join(home, ".gemini", "config");
    mkdirSync(configDir, { recursive: true });
    writeFileSync(
      join(configDir, "mcp_config.json"),
      JSON.stringify({ mcpServers: { scout: { command: "scout", args: ["mcp"] } } }, null, 2),
    );

    const result = installAntigravityScout({
      home,
      sourceDir: DEFAULT_PLUGIN_SOURCE,
      launch: { command: "scout", args: ["mcp"] },
    });

    assert.equal(result.status, "installed");
    assert.equal(result.globalMcpHasScout, true);
    assert.equal(result.writePluginMcp, false);
    assert.equal(existsSync(join(result.targetDir, "plugin.json")), true);
    assert.equal(existsSync(join(result.targetDir, "mcp_config.json")), false);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("project install writes into <project>/.agents/plugins/scout and dry-run does not touch disk", () => {
  const root = makeTempDir("agy-scout-project-");
  const home = join(root, "home");
  const project = join(root, "repo");
  mkdirSync(home, { recursive: true });
  mkdirSync(project, { recursive: true });

  try {
    const dry = installAntigravityScout({
      home,
      scope: "project",
      projectPath: project,
      dryRun: true,
      launch: { command: "scout", args: ["mcp"] },
    });
    assert.equal(dry.status, "would_install");
    assert.equal(existsSync(dry.targetDir), false);

    const real = installAntigravityScout({
      home,
      scope: "project",
      projectPath: project,
      launch: { command: "scout", args: ["mcp"] },
    });
    assert.equal(real.status, "installed");
    assert.equal(real.targetDir, join(project, ".agents", "plugins", "scout"));
    assert.equal(existsSync(join(real.targetDir, "plugin.json")), true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("runDoctor reports healthy ACP setup and flags duplicate MCP entries", () => {
  const home = makeTempDir("agy-scout-doctor-");
  try {
    installAntigravityScout({
      home,
      sourceDir: DEFAULT_PLUGIN_SOURCE,
      launch: { command: "/usr/local/bin/scout", args: ["mcp"] },
    });

    const healthy = runDoctor({
      home,
      resolveBin: (names) => `/usr/local/bin/${names[0]}`,
      readVersion: (bin) => {
        if (bin.endsWith("/agy")) return "agy 1.5.20";
        if (bin.endsWith("/bun")) return "1.4.4";
        return "0.6.2";
      },
    });
    assert.equal(healthy.ok, true);

    const configDir = join(home, ".gemini", "config");
    writeFileSync(
      join(configDir, "mcp_config.json"),
      JSON.stringify({ mcpServers: { scout: { command: "scout", args: ["mcp"] } } }, null, 2),
    );
    const duplicate = runDoctor({
      home,
      resolveBin: (names) => `/usr/local/bin/${names[0]}`,
      readVersion: (bin) => (bin.endsWith("/agy") ? "agy 1.5.20" : "1.4.4"),
    });
    assert.equal(duplicate.ok, false);
    const mcpCheck = duplicate.checks.find((entry) => entry.name === "mcp");
    assert.equal(mcpCheck?.ok, false);
    assert.match(mcpCheck?.detail ?? "", /Duplicate scout MCP entry/);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("the shipped mcp_config.json stays a plain `scout mcp` stdio entry with UI profile and hosted chat", () => {
  // `scout setup antigravity` skips its own MCP registration when the plugin
  // entry is `scout mcp`, and OPENSCOUT_MCP_PROFILE requests the full UI MCP App
  // profile on the multi-profile shared HTTP MCP server.
  const shipped = JSON.parse(readFileSync(join(DEFAULT_PLUGIN_SOURCE, "mcp_config.json"), "utf8"));
  assert.deepEqual(Object.keys(shipped.mcpServers), ["scout", "scout-chat-hosted"]);
  assert.deepEqual(shipped.mcpServers.scout, {
    command: "scout",
    args: ["mcp"],
    env: {
      OPENSCOUT_MCP_PROFILE: "default,chat,routing,operator,apps,tasks",
    },
  });
  assert.deepEqual(shipped.mcpServers["scout-chat-hosted"], {
    url: "https://chat.openscout.app/mcp",
  });
});

test("a Scout MCP entry in any Antigravity user config folder suppresses the plugin copy", () => {
  for (const [dir, name] of [["antigravity-cli", "scout"], ["antigravity", "scout"], ["config", "scout-local"]]) {
    const home = makeTempDir("agy-scout-folders-");
    try {
      const configDir = join(home, ".gemini", dir);
      mkdirSync(configDir, { recursive: true });
      writeFileSync(
        join(configDir, "mcp_config.json"),
        JSON.stringify({ mcpServers: { [name]: { command: "scout", args: ["mcp"] } } }),
      );

      assert.deepEqual(findGlobalScoutMcpEntries(home), [
        { name, path: join(configDir, "mcp_config.json"), disabled: false },
      ]);

      const result = installAntigravityScout({
        home,
        sourceDir: DEFAULT_PLUGIN_SOURCE,
        launch: { command: "scout", args: ["mcp"] },
      });
      assert.equal(result.writePluginMcp, false);
      assert.equal(result.globalMcpPath, join(configDir, "mcp_config.json"));
      assert.equal(existsSync(join(result.targetDir, "mcp_config.json")), false);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  }
});

test("runDoctor fails on a disabled user-level entry and warns about old Scout and the retired plugin", () => {
  const home = makeTempDir("agy-scout-doctor-warn-");
  const resolveBin = (names) => `/usr/local/bin/${names[0]}`;
  const versions = (scout) => (bin) => {
    if (bin.endsWith("/agy")) return "agy 1.6.3";
    if (bin.endsWith("/bun")) return "1.4.4";
    return scout;
  };
  try {
    const configDir = join(home, ".gemini", "config");
    mkdirSync(configDir, { recursive: true });
    writeFileSync(
      join(configDir, "mcp_config.json"),
      JSON.stringify({ mcpServers: { scout: { command: "scout", args: ["mcp"], disabled: true } } }),
    );
    installAntigravityScout({
      home,
      sourceDir: DEFAULT_PLUGIN_SOURCE,
      launch: { command: "scout", args: ["mcp"] },
    });

    const disabled = runDoctor({ home, resolveBin, readVersion: versions("0.11.3") });
    const mcp = disabled.checks.find((entry) => entry.name === "mcp");
    assert.equal(mcp.ok, false);
    assert.match(mcp.detail, /is disabled/);
    assert.equal(disabled.checks.find((entry) => entry.name === "scout").warn, false);

    writeFileSync(
      join(configDir, "mcp_config.json"),
      JSON.stringify({ mcpServers: { scout: { command: "scout", args: ["mcp"] } } }),
    );
    mkdirSync(join(configDir, "plugins", "scout-antigravity"), { recursive: true });

    const warned = runDoctor({ home, resolveBin, readVersion: versions("0.11.2") });
    assert.equal(warned.ok, true);
    const scout = warned.checks.find((entry) => entry.name === "scout");
    assert.equal(scout.warn, true);
    assert.match(scout.detail, /scout update/);
    const plugin = warned.checks.find((entry) => entry.name === "plugin");
    assert.equal(plugin.warn, true);
    assert.match(plugin.detail, /scout-antigravity/);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("isEvergreenScoutVersion starts at Scout 0.11.3", () => {
  assert.equal(isEvergreenScoutVersion("0.11.3"), true);
  assert.equal(isEvergreenScoutVersion("scout 0.12.0"), true);
  assert.equal(isEvergreenScoutVersion("0.11.2"), false);
  assert.equal(isEvergreenScoutVersion(null), false);
});
