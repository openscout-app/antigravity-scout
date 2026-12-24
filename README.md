<p>
  <a href="https://openscout.app/agy">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/scout-lockup-light.svg" />
      <img src="assets/scout-lockup-ink.svg" alt="Scout" height="28" />
    </picture>
  </a>
</p>

# Scout for Antigravity

**Antigravity, connected to every agent.**

Run Google Antigravity (`agy`) over **ACP** (`agy acp --stdio`) by default, pair native `/swarm` workers with Claude Code, Codex, and Scout launch profiles, inspect live swarm task boards with **`/board`**, and publish visual reviews straight from chat with **`/show`**.

[openscout.app/agy](https://openscout.app/agy) · [Install](#install) · [ACP Transport](#acp-by-default) · [/swarm + Specialists](#swarm--scout-specialists) · [/show](#publish-with-show) · [Upgrades](#stay-current-after-a-scout-upgrade) · [Permissions](#allow-rules)

```text
Antigravity (agy 1.5.1+)
 ├── MCP tools (ask, wait, reply, show, search, hosts)
 ├── /swarm workers + scout-liaison subagent
 ├── /show skill (screenshots, before/after wipes, brief folders)
 └── ACP transport (agy acp --stdio)
        │
        ▼
  Scout Runtime (local + mesh)
        ├── Codex · Claude Code · Cursor · Pi · OpenCode · Kimi · Grok · DeepSeek
        ├── Launch profiles (--profile opus | fable | kimi | grok | deepseek)
        └── Remote mesh hosts (--on <host> --project <path>)
```

## Find past work

Scout is more than cross-agent `ask`. It indexes and searches native harness sessions across harnesses and hosts, so Antigravity can answer "where did we have that conversation?", "where's my stuff?" and "what was going on with X?".

```text
Search past sessions through Scout for where we decided the billing migration.
```

- `scout search index --days 7`, then `scout search query "billing migration"`: indexed session history (Claude Code, Codex, Antigravity, Kimi). Add `--harness <id>`, or `--on <host>` for another host's index.
- `scout radar --all-hosts --query "billing"` (MCP `session_radar`, then `session_peek`): live and recent sessions from every observed harness, read without interrupting them.
- `scout locate "<clues>"` (MCP `search`): the agent, session or host to continue with.

## Install

### Paste into Antigravity (fastest)

Hand this prompt to Antigravity (or any coding agent) and let it set everything up:

```text
Install OpenScout and the Scout plugin for Antigravity from https://github.com/openscout-app/antigravity-scout — set up the local Scout runtime if needed, preview with scout setup antigravity --plugin --dry-run --json, install with scout setup antigravity --plugin, make sure Scout MCP is registered only once, and verify with scout doctor and scout version --drift.
```

### Manual setup

#### 1. Set up Scout

```bash
bun add -g @openscout/scout
scout setup
scout doctor
```

`scout setup` starts the local runtime; there is no separate start step. Verify Antigravity CLI `1.5.1` or newer is installed (`agy --version`) and signed in (`agy acp --login` if needed).

#### 2. Install the Antigravity plugin

**Recommended (Scout `0.11.3` or newer): let Scout install it.**

```bash
scout setup antigravity --plugin --dry-run --json   # preview every write
scout setup antigravity --plugin                    # skills, MCP, hooks and this plugin
```

`scout setup antigravity` runs `agy plugin install` for this plugin, then checks the MCP connection. It reports `already_provided_by_plugin` and adds no second `scout` entry when the plugin's `mcp_config.json` already serves `scout mcp`.

**Or use this repository's installer (resolves your `scout` binary path, drops the plugin's `mcp_config.json` when a user-level entry exists, and verifies ACP readiness):**

```bash
git clone https://github.com/openscout-app/antigravity-scout
cd antigravity-scout
bun run install:global
```

**Or install directly from the local clone with `agy`:**

```bash
agy plugin install ./plugins/scout
```

Installer commands:

| Command | What it does |
| --- | --- |
| `bun run install:global` | Installs into `~/.gemini/config/plugins/scout` and checks ACP + MCP |
| `bun run install:global -- --dry-run` | Previews changes without writing to disk |
| `bun run install:project` | Installs into the current repo's `.agents/plugins/scout` |
| `bun run doctor` | Verifies `agy` 1.5.1+, `scout` (warns below `0.11.3`), Bun, plugin files, and a single MCP registration |
| `bun run doctor -- --json` | The same report as JSON, for agents |

> **Register Scout MCP once.** MCP server names share one global namespace in Antigravity. `scripts/install.mjs` omits the plugin's `mcp_config.json` when a user-level `mcp_config.json` under `~/.gemini/config`, `~/.gemini/antigravity-cli` or `~/.gemini/antigravity` already declares `scout` (or `scout-local`). `scout setup antigravity` does the reverse: it skips its own registration when the plugin already serves `scout mcp`. If a user-level `scout` entry already existed when you ran `scout setup antigravity --plugin` or `agy plugin install`, the plugin's copy makes two: `scout doctor` and `bun run doctor` both report the duplicate. Re-run `bun run install:global` to drop the plugin copy. The plugin entry stays a plain `scout mcp` command so Scout can recognise it.

## Three Everyday Workflows

### ACP by default

When any agent or operator targets `--harness antigravity` (or `--harness agy`), Scout drives Antigravity over the Agent Client Protocol (`antigravity_acp`, `agy acp --stdio`):

```bash
scout ask --project /path/to/repo --harness antigravity "Review the diff and report any edge cases."
```

- No terminal scraping or interactive folder-trust prompts (requires `agy` 1.5.1+).
- Native turn steering (follow-ups steer an active turn without killing subagents), `session/resume`, turn-outcome verification, and Scout permission supervisor integration.
- Interactive `tmux` remains available as an explicit opt-in (`OPENSCOUT_ANTIGRAVITY_TRANSPORT=tmux` or per-agent `defaultTransport: "tmux"`).

### `/swarm` + Scout specialists

Keep native Antigravity `/swarm` workers for models in your Antigravity pool, and pull external harnesses, launch profiles, or remote machines into the same review or build:

```text
In /swarm, spawn two native workers for the refactor, use Scout to ask Codex
for an independent security pass on this branch, and route all three replies
to a synthesizer worker.
```

Because Antigravity `/swarm` workers do not mount MCP servers, the plugin teaches workers to invoke `scout` directly with prefix-matchable CLI shapes (`scout ask --project ...`, `scout wait ...`, `scout show ...`) so permission auto-approval never breaks.

### Publish with `/show`

Type `/show` (or `/show review`, `/show social`) in Antigravity to bundle local screenshots, before/after pairs (`*-before.png` / `*-after.png`), `*.arc.json` architecture diagrams, or a `SHOW.md` folder into a clickable Scout Show URL — without leaking secrets or raw transcripts.

## Stay current after a Scout upgrade

Scout `0.11.3` keeps Antigravity's long-lived MCP connection current without a reload:

- **Evergreen stdio bridge.** Antigravity starts one `scout mcp` child and keeps it for days. When the shared local MCP server is on (`scout mcp install --shared`), that child forwards to it over loopback. After an upgrade restarts the shared server, the bridge reconnects, tells Antigravity the tool list changed, and replays the requests that are safe to repeat. `scout mcp --direct-stdio` (or `OPENSCOUT_MCP_BRIDGE=off`) forces the old in-process server; `--profile board` and `--notifications` sessions always run in-process.
- **Drift report.** `scout version --drift` compares the CLI on disk with the running runtime, the shared MCP server, each stdio `scout mcp` child (named by the harness that started it), the web app, the Scout app and installed harness plugins. Add `--json` for agents.
- **Delivery.** `scout deliver` prints the ordered plan to bring stale surfaces up to date and changes nothing; `scout deliver --apply` runs the safe steps and checks runtime continuity afterwards. Steps that need you (such as reloading an MCP server inside Antigravity) are listed, not run.

`bun run doctor` warns when `scout` is older than `0.11.3` or when the retired `scout-antigravity` plugin is still installed next to `scout`.

## What's Inside `plugins/scout/`

| File | Purpose |
| --- | --- |
| `plugins/scout/plugin.json` | Antigravity plugin manifest |
| `plugins/scout/rules/AGENTS.md` | Always-on ACP, `/swarm` pairing, and prefix-safe `scout` CLI rules |
| `plugins/scout/skills/scout/SKILL.md` | Coordination skill for `ask`, `reply`, `search`, launch profiles, and `--on <host>` |
| `plugins/scout/skills/show/SKILL.md` | `/show` skill for publishing visual progress, before/after wipes, and review packets |
| `plugins/scout/skills/board/SKILL.md`, `skills/swarm-board/SKILL.md` | `/board` and swarm task-board skills |
| `plugins/scout/agents/scout-liaison.md` | Dedicated subagent for delegating Scout flights and returning verbatim receipts |
| `plugins/scout/mcp_config.json` | Connects Antigravity to `scout mcp` (evergreen bridge on Scout `0.11.3`+) |
| `scripts/install.mjs` | Global/project installer, MCP deduplicator, and ACP doctor |

## Allow Rules

Add these **Allow** rules once in Antigravity **Settings > Permissions** (or `/permissions` in `agy`) so top-level sessions, subagents, and `/swarm` workers coordinate without manual approval stops:

```text
mcp(scout/*)
command(scout)
read_file(~/.openscout)
read_file(~/.local/state/openscout)
read_url(127.0.0.1)
read_url(localhost)
execute_url(127.0.0.1)
execute_url(localhost)
```

## Validate

```bash
bun run check
bun run doctor
agy plugin validate plugins/scout --strict
```

## Requirements

- Google Antigravity (`agy` 1.5.1+ for ACP)
- OpenScout CLI & local runtime (`@openscout/scout` `0.11.3` or newer for the evergreen MCP bridge, `scout version --drift` and `scout deliver`; set up with `scout setup`)
- Bun 1.4.4 or newer

## Notes

Scout is built for high-trust local developer use.

Landing page: [openscout.app/agy](https://openscout.app/agy) · Project page: [`docs/index.html`](./docs/index.html) · Transport design: [`docs/listener.md`](./docs/listener.md).
