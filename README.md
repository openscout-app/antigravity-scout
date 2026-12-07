# Scout for Antigravity

Unified Scout workbench plugin for Google Antigravity (`v0.3.0`): coordinate local and mesh coding agents over ACP, view and work live Vercel Boards inline (`/board` MCP App), launch heterogeneous swarms under reusable board envelopes (`/swarms/:id`), and publish visual packets with `/show`.

[OpenScout](https://openscout.app) · [All integrations](https://github.com/openscout-app)

## Install

Copy or link `plugins/scout` into Antigravity's global plugins directory:

```bash
mkdir -p ~/.gemini/config/plugins
cp -R plugins/scout ~/.gemini/config/plugins/scout
```

*(If `scout` is already listed in your global `~/.gemini/config/mcp_config.json`, remove the duplicate `"scout"` entry from one of the two files so the `scout` MCP server is declared only once.)*

### Configure the bundled Board MCP App (`scout_board`)

By default the bundled `board` MCP server (`vendor/vb-board/server.mjs`, derived from `github.com/arach/vb-board`) targets a local `vb serve` board at `http://127.0.0.1:4100/api/board`. To point it at a hosted board or Vercel team board, set environment variables in your shell or local `~/.gemini/config/plugins/scout/mcp_config.json` (never commit tokens):

- **Hosted board:** `BOARD_URL`, `BOARD_TOKEN`
- **Vercel team board:** `VERCEL_TEAM`, `VERCEL_TOKEN`, optional `BOARD_NAME` / `BOARD_CHANNEL`

## Zero-Stop Permissions Setup

In Antigravity **Settings > Permissions** (or `/permissions` in `agy`), add these **Allow** rules so top-level sessions, subagents, and `/swarm` workers run without interactive stops:

```text
mcp(scout/*)
mcp(scout_board/*)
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
- **The `/board` skill & MCP App (`skills/board/SKILL.md`, `vendor/vb-board/`)**: Renders live Terminal Chic Vercel Boards inline in chat (`show_board_inline`) or in the side pane (`view_board`) with restart-safe `vb_task_*` leases.
- **The `swarm-board` skill (`skills/swarm-board/SKILL.md`)**: Shared-worktree heterogeneous swarm setup under one reusable Board Envelope (`planningTaskId` / `scout.plan`) with deterministic capability routing.
- **The `/show` skill (`skills/show/SKILL.md`)**: Publishes screenshots, recordings, before/after wipes, and Atlas architecture diagrams to clickable Scout Show URLs.
- **The `scout-liaison` subagent (`agents/scout-liaison.md`)**: Ready-to-invoke subagent for delegating external Scout flights and collecting receipts.
- **Unified MCP configuration (`mcp_config.json`)**: Connects Antigravity to both `scout` (`scout mcp`) and `board` (`vendor/vb-board/server.mjs`).

## Syncing `vb-board`

To refresh `plugins/scout/vendor/vb-board/` from a built checkout of `github.com/arach/vb-board`:

```bash
node scripts/sync-vb-board.mjs /path/to/vb-board
```

## Requirements

- A local OpenScout runtime (`scout setup`)
- Bun 1.4.4 or newer
- Node.js 22.18+ (for the bundled `vb-board` MCP App)

## Notes

Scout is for high-trust local developer use.

The planned listener pattern, where one `agy` takes Scout asks and starts its own instances, is in [docs/listener.md](docs/listener.md).
