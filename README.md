# Scout for Antigravity

Unified Scout workbench plugin for Google Antigravity (`v0.3.0`): coordinate local and mesh coding agents over ACP, view and work live boards inline (`/board`), launch heterogeneous swarms under reusable board envelopes (`/swarms/:id`), and publish visual packets with `/show`.

[OpenScout](https://openscout.app) · [All integrations](https://github.com/openscout-app)

## Install

Copy or link `plugins/scout` into Antigravity's global plugins directory:

```bash
mkdir -p ~/.gemini/config/plugins
cp -R plugins/scout ~/.gemini/config/plugins/scout
```

*(If `scout` is already listed in your global `~/.gemini/config/mcp_config.json`, remove the duplicate `"scout"` entry from one of the two files so the `scout` MCP server is declared only once.)*

## Zero-Stop Permissions Setup

In Antigravity **Settings > Permissions** (or `/permissions` in `agy`), add these **Allow** rules so top-level sessions, subagents, and `/swarm` workers run without interactive stops:

```text
mcp(scout/*)
command(scout)
read_file(~/.openscout)
read_file(~/.local/state/openscout)
read_file(~/Library/Application Support/OpenScout)
read_url(127.0.0.1)
read_url(localhost)
execute_url(127.0.0.1)
execute_url(localhost)
```

## What It Adds

- **Always-on `/swarm`, ACP & Board Envelope rules (`rules/AGENTS.md`)**: Pairs native `/swarm` workers with Scout launch profiles and other harnesses, enforces zero-stop `scout` CLI shapes, and surfaces canonical `links.swarm` URLs alongside `/board`.
- **The `scout` skill (`skills/scout/SKILL.md`)**: Progressive-disclosure guide for `ask`, `reply`, `show`, `search`, launch profiles, and `--on <host>` mesh routing.
- **The `/board` skill (`skills/board/SKILL.md`)**: Uses Scout MCP's first-party board app (`show_board_inline`, `view_board`, `ui://vb/board`, and `vb_task_*`) to render live boards inline in chat or in the side pane with restart-safe leases.
- **The `swarm-board` skill (`skills/swarm-board/SKILL.md`)**: Shared-worktree heterogeneous swarm setup under one reusable Board Envelope (`planningTaskId` / `scout.plan`) with deterministic capability routing.
- **The `/show` skill (`skills/show/SKILL.md`)**: Publishes screenshots, recordings, before/after wipes, and Atlas architecture diagrams to clickable Scout Show URLs.
- **The `scout-liaison` subagent (`agents/scout-liaison.md`)**: Ready-to-invoke subagent for delegating external Scout flights and collecting receipts.
- **Thin Scout MCP configuration (`mcp_config.json`)**: Launches `scout mcp` with zero vendored runtime code.

## Requirements

- A local OpenScout runtime (`scout setup`)
- Bun 1.4.4 or newer

## Notes

Scout is for high-trust local developer use.

The planned listener pattern, where one `agy` takes Scout asks and starts its own instances, is in [docs/listener.md](docs/listener.md).
