# Scout for Antigravity

This repository is the Google Antigravity plugin, installer, and readiness
tooling for Scout. It is public. The plugin is named `scout`. It bundles
Scout's always-on ACP and `/swarm` rules, the `scout` coordination skill, the
`scout-liaison` subagent, and the Scout MCP launcher.

## Where work goes

- The plugin invokes `scout` and `scout mcp`. It carries no runtime code and no
  tool implementations.
- Behavior that every harness needs — including the `antigravity-acp` adapter —
  goes to the core repository, `openscout-app/scout`. Land it there first, then
  document or wire it here.
- Behavior specific to Antigravity goes here: `plugin.json`, `rules/AGENTS.md`,
  `agents/scout-liaison.md`, `mcp_config.json`, `scripts/install.mjs`, the
  zero-stop permission grants guide, and `docs/index.html`.

| Path | Holds |
| --- | --- |
| `plugins/scout/plugin.json` | Antigravity plugin manifest |
| `plugins/scout/rules/AGENTS.md` | Always-on ACP, `/swarm`, specialist pairing, and prefix-safe CLI rules |
| `plugins/scout/skills/scout/SKILL.md` | The Scout coordination skill |
| `plugins/scout/agents/scout-liaison.md` | Dedicated Scout liaison subagent |
| `plugins/scout/mcp_config.json` | Starts `scout mcp` |
| `plugins/scout/scripts/run-scout-mcp.sh` | Resolves `scout` and workspace cwd |
| `scripts/install.mjs` | Global/project installer, MCP deduplication, and `--doctor` checks (`--json` for agents) |
| `scripts/install.test.mjs` | Installer and doctor unit tests |
| `docs/index.html` | GitHub Pages landing page |
| `docs/listener.md` | Antigravity ACP transport summary and listener design notes |

## Rules

- Keep `plugin.json` strictly to supported Antigravity manifest fields (`name`,
  `displayName`, `version`, `description`, `logo`, `suggestedPrompts`, `author`,
  `homepage`, `repository`, `disabled`).
- The skill and rules name only tools, flags, and shipped launch profiles
  (`opus`, `fable`, `kimi`, `grok`, `deepseek`) that `scout` and `scout mcp`
  serve. Check a new one against `scout <command> --help` first.
- Scout MCP is registered once. `plugins/scout/mcp_config.json` stays a plain
  `scout mcp` stdio entry with no wrapper script: that is the shape
  `scout setup antigravity --plugin` recognises before it skips its own
  registration, and the shape that bridges to the shared MCP server on Scout
  `0.11.3`+. `scripts/install.mjs` drops the plugin copy when a user-level
  entry exists. A test in `scripts/install.test.mjs` holds the shape.
- Version drift and upgrades belong to core: point at `scout version --drift`
  and `scout deliver` instead of adding update logic here.
- Scout is for high-trust local developer use. Do not claim enterprise,
  compliance, or multi-tenant readiness.
- This repository is public. Do not commit local paths, host names, private
  repository names, credentials, or app source.

## Checks

Before opening a pull request:

- `bun run check` (`node --check scripts/install.mjs`, `node --test scripts/install.test.mjs`, `bash -n plugins/scout/scripts/run-scout-mcp.sh`)
- `agy plugin validate plugins/scout --strict`
- `python3 -m json.tool` on every JSON manifest (`package.json`, `plugins/scout/plugin.json`, `plugins/scout/mcp_config.json`)

## Commits and pull requests

- Commit subjects are plain sentences, without gitmoji: `Warn when Scout MCP is registered twice`.
- No AI co-author trailers or "Generated with" lines.
- Push a branch to `openscout-app/antigravity-scout` and open a pull request
  into `main`.
