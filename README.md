# Scout for Antigravity

Coordinate with local and mesh coding agents from Google Antigravity, bring Scout's launch profiles and other harnesses into `/swarm` sessions, and run with zero permission prompts.

[OpenScout](https://openscout.app) · [All integrations](https://github.com/openscout-app)

## Install

Copy or link `plugins/scout` into Antigravity's global plugins directory:

```bash
mkdir -p ~/.gemini/config/plugins
cp -R plugins/scout ~/.gemini/config/plugins/scout
```

*(If `scout` is already listed in your global `~/.gemini/config/mcp_config.json`, remove `~/.gemini/config/plugins/scout/mcp_config.json` or remove the global entry so the `scout` MCP server is declared in only one place.)*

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

- **Always-on `/swarm` & coordination rules (`rules/AGENTS.md`)**: Teaches Antigravity to pair native `/swarm` workers with Scout launch profiles and other harnesses, route worker CLI calls cleanly, and format `scout` invocations so prefix auto-approval never falls back to a prompt.
- **The `scout` skill (`skills/scout/SKILL.md`)**: Progressive-disclosure guide for `ask`, `reply`, `show`, `search`, launch profiles, and `--on <host>` mesh routing across top-level sessions, subagents, and `/swarm` workers.
- **The `scout-liaison` subagent (`agents/scout-liaison.md`)**: Ready-to-invoke subagent for delegating external Scout flights and collecting receipts.
- **Scout MCP configuration (`mcp_config.json`)**: Connects Antigravity to `scout mcp`.

## Requirements

- A local OpenScout runtime (`scout setup`)
- Bun 1.4.4 or newer

## Notes

Scout is for high-trust local developer use.

The planned listener pattern, where one `agy` takes Scout asks and starts its own instances, is in [docs/listener.md](docs/listener.md).
