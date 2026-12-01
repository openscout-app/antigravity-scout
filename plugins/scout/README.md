# Scout Plugin for Antigravity

Bundles Scout's always-on ACP and `/swarm` rules, the `scout` coordination skill, the `/show` publishing skill, the `scout-liaison` subagent, and the `scout` MCP launcher into one Antigravity plugin (`~/.gemini/config/plugins/scout/`).

## Quick Start

1. Make sure Scout is set up locally:

   ```bash
   bun add -g @openscout/scout
   scout setup
   scout up
   ```

2. Verify Antigravity is on `1.5.1` or newer for ACP (`agy --version`) and signed in (`agy acp --login` if needed).
3. Add the Zero-Stop Permission Grants below in Antigravity (`/permissions` or **Settings > Permissions**).
4. Run a first ask in plain language or check `scout status` / `scout runtimes`.

## Antigravity ACP

Scout engages Antigravity programmatically over ACP (`agy acp --stdio`) by default whenever any agent or operator targets `--harness antigravity` (or `--harness agy`). ACP provides native turn steering, `session/resume`, and clean execution without terminal scraping or folder-trust dialogs. Interactive `tmux` stays available as an explicit opt-in via `OPENSCOUT_ANTIGRAVITY_TRANSPORT=tmux`.

## Zero-Prompt, Zero-Stop Permission Grants

Add the following **Allow** grants in Antigravity (**Settings > Permissions** or `/permissions` in `agy`) so top-level sessions, subagents, and `/swarm` workers never pause on a permission dialog when coordinating through Scout:

| Allow Grant | Purpose |
| --- | --- |
| `mcp(scout/*)` | Auto-approves all Scout MCP tools (`ask`, `invocations_wait`, `show`, `agents_search`, `hosts_list`, `whoami`, `reply`). |
| `command(scout)` | Auto-approves `scout <subcommand> ...` inside the terminal sandbox. |
| `read_file(~/.openscout)` | Feeds `~/.openscout` (such as `crew.json`) into the sandbox read allowlist. |
| `read_file(~/.local/state/openscout)` | Feeds local derived state into the sandbox read allowlist. |
| `read_file(~/Library/Application Support/OpenScout)` | Feeds macOS Scout support metadata into the sandbox read allowlist. |
| `read_url(127.0.0.1)` | Allows sandboxed `scout` CLI calls to reach the local Scout runtime (`127.0.0.1:43110`). |
| `read_url(localhost)` | Allows sandboxed localhost health and runtime checks. |
| `execute_url(127.0.0.1)` | Lets the browser subagent open local Scout web and `/embed/view` previews without origin prompts. |
| `execute_url(localhost)` | Lets the browser subagent interact with `localhost` previews without origin prompts. |

> **Note on duplicate MCP entries**: If `scout` is already configured in your global `~/.gemini/config/mcp_config.json`, omit `mcp_config.json` from `~/.gemini/config/plugins/scout/` (or remove the duplicate entry from global `mcp_config.json`) since MCP server names share one global namespace in Antigravity. Using `scripts/install.mjs` from `openscout-app/antigravity-scout` handles this deduplication automatically.
