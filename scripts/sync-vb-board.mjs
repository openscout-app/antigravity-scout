#!/usr/bin/env node
// Sync the bundled vb-board MCP App (github.com/arach/vb-board, MIT) into plugins/scout/vendor/vb-board.
// Usage: node scripts/sync-vb-board.mjs /path/to/built/vb-board
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const from = process.argv[2];
if (!from) {
  console.error("Usage: node scripts/sync-vb-board.mjs <path-to-vb-board-repo>");
  process.exit(1);
}

const out = join(repoRoot, "plugins/scout/vendor/vb-board");
mkdirSync(out, { recursive: true });

copyFileSync(join(from, "plugin-dist/vb-board/server.mjs"), join(out, "server.mjs"));
copyFileSync(join(from, "plugin-dist/vb-board/board-view.html"), join(out, "board-view.html"));
copyFileSync(join(from, "LICENSE"), join(out, "LICENSE"));

const pkg = JSON.parse(readFileSync(join(from, "package.json"), "utf8"));
let commit = null;
try {
  commit = execFileSync("git", ["-C", from, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
} catch {}

writeFileSync(
  join(out, "source.json"),
  `${JSON.stringify({ package: pkg.name, version: pkg.version, license: pkg.license, repository: "https://github.com/arach/vb-board", commit }, null, 2)}\n`,
);
console.log(`[vb-board] synced ${pkg.name}@${pkg.version}${commit ? ` (${commit.slice(0, 7)})` : ""} into plugins/scout/vendor/vb-board`);
