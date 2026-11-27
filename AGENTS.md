# Scout for Antigravity

This repository is the Google Antigravity plugin for Scout. It is public. The
plugin is named `scout`. It bundles Scout's always-on `/swarm` preferences, the
`scout` coordination skill, the `scout-liaison` subagent, and the Scout MCP
launcher.

## Where work goes

- The plugin invokes `scout` and `scout mcp`. It carries no runtime code and no
  tool implementations.
- Behavior that every harness needs goes to the core repository,
  `openscout-app/scout`. Land it there first, then use it here.
- Behavior specific to Antigravity goes here: `plugin.json`, `rules/AGENTS.md`,
  `agents/scout-liaison.md`, `mcp_config.json`, and the zero-stop permission
  grants guide.

| Path | Holds |
| --- | --- |
| `plugins/scout/plugin.json` | Antigravity plugin manifest |
| `plugins/scout/rules/AGENTS.md` | Always-on `/swarm`, specialist pairing, and prefix-safe CLI rules |
| `plugins/scout/skills/scout/SKILL.md` | The Scout coordination skill |
| `plugins/scout/agents/scout-liaison.md` | Dedicated Scout liaison subagent |
| `plugins/scout/mcp_config.json` | Starts `scout mcp` |
| `plugins/scout/scripts/run-scout-mcp.sh` | Resolves `scout` and workspace cwd |

## Rules

- Keep `plugin.json` strictly to supported Antigravity manifest fields (`name`,
  `displayName`, `version`, `description`, `logo`, `suggestedPrompts`, `author`,
  `homepage`, `repository`, `disabled`).
- The skill names only tools and flags that `scout` and `scout mcp` serve.
- Scout is for high-trust local developer use. Do not claim enterprise,
  compliance, or multi-tenant readiness.
- This repository is public. Do not commit local paths, host names, private
  repository names, credentials, or app source.

## Checks

Before opening a pull request:

- `bash -n plugins/scout/scripts/run-scout-mcp.sh`
- `python3 -m json.tool` on every JSON manifest (`plugin.json`, `mcp_config.json`)

## Commits and pull requests

- Commit subjects are plain sentences. No AI co-author trailers or
  "Generated with" lines.
- Push a branch to `openscout-app/antigravity-scout` and open a pull request
  into `main`.
