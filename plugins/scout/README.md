# Scout Plugin for Antigravity

Bundles Scout's always-on ACP and `/swarm` rules, the `scout` coordination skill, the `/board` and `swarm-board` task-board skills, the `/show` publishing skill, the `scout-liaison` subagent, and the thin `scout mcp` launcher into one Antigravity plugin (`~/.gemini/config/plugins/scout/`).

Scout also indexes and searches native harness sessions across harnesses and hosts: ask "where did we have that conversation?" and the agent uses `scout search query "..."`, `session_radar` and `session_peek` (`scout radar --all-hosts`), or `scout locate "<clues>"`.

## Quick Start

1. Make sure Scout is set up locally:

   ```bash
   bun add -g @openscout/scout
   scout setup
   scout setup antigravity --plugin
   ```

   `scout setup` starts the local runtime. `scout setup antigravity --plugin` installs this plugin and wires skills, MCP and hooks; add `--dry-run --json` to preview.

2. Verify Antigravity is on `1.5.1` or newer for ACP (`agy --version`) and signed in (`agy acp --login` if needed).
3. Add the Zero-Stop Permission Grants below in Antigravity (`/permissions` or **Settings > Permissions**).
4. Run a first ask in plain language or check `scout status` / `scout runtimes`.
5. After a Scout upgrade, run `scout version --drift` to see which surfaces are stale and `scout deliver` to preview the safe updates (`--apply` runs them).

## Antigravity ACP

Scout engages Antigravity programmatically over ACP (`agy acp --stdio`) by default whenever any agent or operator targets `--harness antigravity` (or `--harness agy`). ACP provides native turn steering, `session/resume`, and clean execution without terminal scraping or folder-trust dialogs. Interactive `tmux` stays available as an explicit opt-in via `OPENSCOUT_ANTIGRAVITY_TRANSPORT=tmux`.

## Zero-Prompt, Zero-Stop Permission Grants

Add the following **Allow** grants in Antigravity (**Settings > Permissions** or `/permissions` in `agy`) so top-level sessions, subagents, and `/swarm` workers never pause on a permission dialog when coordinating through Scout:

| Allow Grant | Purpose |
| --- | --- |
| `mcp(scout/*)` | Auto-approves all Scout MCP tools (`ask`, `wait`, `show`, `agent_search`, `host_list`, `whoami`, `reply`). Older names such as `invocations_wait` still work as aliases. |
| `command(scout)` | Auto-approves `scout <subcommand> ...` inside the terminal sandbox. |
| `read_file(~/.openscout)` | Feeds `~/.openscout` (such as `crew.json`) into the sandbox read allowlist. |
| `read_file(~/.local/state/openscout)` | Feeds local derived state into the sandbox read allowlist. |
| `read_url(127.0.0.1)` | Allows sandboxed `scout` CLI calls to reach the local Scout runtime (`127.0.0.1:43110`). |
| `read_url(localhost)` | Allows sandboxed localhost health and runtime checks. |
| `execute_url(127.0.0.1)` | Lets the browser subagent open local Scout web and `/embed/view` previews without origin prompts. |
| `execute_url(localhost)` | Lets the browser subagent interact with `localhost` previews without origin prompts. |

## One Scout MCP registration

MCP server names share one global namespace in Antigravity, so register `scout` once:

- `scout setup antigravity` sees this plugin's `mcp_config.json` (`scout mcp`) and adds no second entry (`already_provided_by_plugin`).
- If a user-level `mcp_config.json` under `~/.gemini/config`, `~/.gemini/antigravity-cli` or `~/.gemini/antigravity` already declares `scout`, omit `mcp_config.json` from `~/.gemini/config/plugins/scout/`. `scripts/install.mjs` from `openscout-app/antigravity-scout` does this for you, and its `--doctor` reports a duplicate.
- Keep the plugin entry a plain `scout mcp` command. Remove the retired `scout-antigravity` plugin if it is still installed.

## Evergreen MCP connection

On Scout `0.11.3`+, the `scout mcp` child that Antigravity starts forwards to the shared local MCP server when it is on (`scout mcp install --shared`). When an upgrade restarts that server, the child reconnects and announces the new tool list; Antigravity keeps its connection. `scout mcp --direct-stdio` forces the in-process server. `--profile board` always runs in-process.
