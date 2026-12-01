<p>
  <a href="https://openscout.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/scout-lockup-light.svg" />
      <img src="assets/scout-lockup-ink.svg" alt="Scout" height="28" />
    </picture>
  </a>
</p>

# Scout for Antigravity

Coordinate with local and mesh coding agents from Google Antigravity, run Antigravity over ACP (`agy acp --stdio`) as a first-class Scout harness, bring Scout's launch profiles and other harnesses into `/swarm` sessions, and run with zero permission prompts.

[Website](https://openscout-app.github.io/antigravity-scout/) · [Install](#install) · [First ask](#first-ask) · [Permissions](#zero-stop-permissions-setup) · [OpenScout](https://openscout.app) · [All integrations](https://github.com/openscout-app)

## Install

### 1. Set up Scout

```bash
bun add -g @openscout/scout
scout setup
scout up
```

Make sure Antigravity CLI `1.5.1` or newer is installed (`agy --version`) and signed in (`agy acp --login` if needed).

### 2. Install the Antigravity plugin

**Direct install with `agy` (fastest):**

```bash
agy plugin install https://github.com/openscout-app/antigravity-scout/tree/main/plugins/scout
```

**Or use the installer script** (resolves your local `scout` binary path, deduplicates global `~/.gemini/config/mcp_config.json`, supports project-scoped installs, and runs ACP readiness diagnostics):

```bash
git clone https://github.com/openscout-app/antigravity-scout
cd antigravity-scout
bun run install:global
```

Installer options:

- Preview without writing: `bun run install:global -- --dry-run`
- Install for one workspace only (`.agents/plugins/scout`): `bun run install:project`
- Check ACP, CLI, plugin, and MCP health: `bun run doctor`

*(MCP server names share one global namespace in Antigravity. If `scout` is already configured in `~/.gemini/config/mcp_config.json`, `scripts/install.mjs` automatically omits the plugin's `mcp_config.json` so there is no duplicate entry. If you used `agy plugin install` directly and already have a global `scout` entry, remove one of the two.)*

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

## First ask

**From Antigravity to another harness** — ask in plain language:

```text
Use Scout to ask a Codex agent in /path/to/repo to review this diff.
Keep the returned work handle for follow-up.
```

**From Scout or another harness to Antigravity (over ACP)** — Antigravity runs over `agy acp --stdio` by default:

```bash
scout ask --project /path/to/repo --harness antigravity "Review the diff and report any edge cases."
```

You can also target Antigravity in `/swarm` alongside other harnesses, launch profiles (`--profile opus|fable|kimi|grok`), crew roles (`--role <slot>`), or remote mesh hosts (`--on <host>`).

## Antigravity ACP transport

Scout engages Antigravity programmatically over the Agent Client Protocol (`antigravity_acp`, `agy acp --stdio`) by default:

- No folder-trust dialog or terminal scraping (requires `agy` 1.5.1+).
- Native turn steering (follow-ups steer an active turn without killing subagents), `session/resume`, turn-outcome verification, and Scout permission supervisor integration.
- Interactive `tmux` stays available as an explicit opt-in via `OPENSCOUT_ANTIGRAVITY_TRANSPORT=tmux` or per-agent `defaultTransport: "tmux"`.

## What it adds

- **Always-on ACP & `/swarm` rules (`plugins/scout/rules/AGENTS.md`)**: Teaches Antigravity to pair native `/swarm` workers with Scout launch profiles and other harnesses, use ACP by default, and format `scout` CLI calls so prefix auto-approval never falls back to a prompt.
- **The `scout` skill (`plugins/scout/skills/scout/SKILL.md`)**: Progressive-disclosure guide for `ask`, `reply`, `show`, `search`, launch profiles, and `--on <host>` mesh routing across top-level sessions, subagents, and `/swarm` workers.
- **The `scout-liaison` subagent (`plugins/scout/agents/scout-liaison.md`)**: Ready-to-invoke subagent for delegating external Scout flights and collecting durable receipts.
- **Scout MCP configuration (`plugins/scout/mcp_config.json`)**: Connects Antigravity to `scout mcp`.
- **Installer & doctor (`scripts/install.mjs`)**: Global/project install, MCP deduplication, and `agy` ACP version checks.

## Validate

```bash
bun run check
bun run doctor
agy plugin validate plugins/scout --strict
```

## Requirements

- Google Antigravity (`agy` 1.5.1+ for ACP)
- A local OpenScout runtime (`scout setup` and `scout up`)
- Bun 1.4.4 or newer

## Notes

Scout is for high-trust local developer use.

The project page lives at [`docs/index.html`](./docs/index.html) and is served by GitHub Pages from the `docs/` folder on `main`. Transport details and the planned single-process listener design are in [`docs/listener.md`](./docs/listener.md).
