# Scout in Antigravity & `/swarm`

Scout is part of your default multi-agent and `/swarm` toolkit. Whenever work crosses repositories, benefits from external coding-agent harnesses or specialist models, or runs across mesh hosts, fold Scout into the plan alongside native Antigravity tools.

## Find Past Work Across Harnesses

Scout is not only `ask`: it indexes and searches native harness sessions across harnesses and hosts. For "where did we have that conversation?", "where's my stuff?" or "what was going on with X?":

- `scout search query "billing migration" --days 7` searches indexed session history (`scout search index --days 7` first; `--on <host>` for another host's index).
- MCP `session_radar` (`query`, `allHosts: true`) or `scout radar --all-hosts --query "billing"` lists live and recent sessions; `session_peek` briefs one without interrupting it.
- MCP `search` or `scout locate "<clues>"` returns the address to continue with `ask`.

## Antigravity ACP as Primary Transport

Scout drives Antigravity programmatically over the Agent Client Protocol (`agy acp --stdio`) by default when any agent or operator targets `--harness antigravity` (or `--harness agy`).

- Responsible programmatic agent-to-agent interaction over ACP is supported with no artificial pacing or terminal scraping.
- ACP gives Scout native turn steering (a follow-up during an active turn steers it without killing subagents), `session/resume`, turn-outcome verification, and Scout permission supervisor integration (requires `agy` 1.5.1+).
- Interactive `tmux` stays available only as an explicit opt-in (`OPENSCOUT_ANTIGRAVITY_TRANSPORT=tmux` or per-agent `defaultTransport: "tmux"`).

## Swarm & Specialist Preferences

- **Pair native `/swarm` workers with Scout specialists**:
  - Use native `/swarm` `model` pins for models inside Antigravity's pool.
  - Reach other harnesses, models, and launch profiles through Scout: a harness and model (`--harness codex --model <model>`, `--harness claude`, `--harness antigravity`, or MCP `harness` and `model`), Scout's launch profiles (`--profile fable|kimi|grok|opus|deepseek`), a runtime literal (`--runtime <harness>[/<model>[/<effort>]]`; OpenCode and Pi models keep their provider, as in `opencode/opencode-go/deepseek-v4.1-flash`), crew slots (`--role <slot>`), and remote mesh hosts (`--on <host> --project <path-on-host>`). `scout runtimes` lists what is ready.
- **Reviews & second opinions**: When asked for a product, design, or architecture review in `/swarm`, run independent reviewers in parallel (such as a native `/swarm` worker plus a Scout flight to another harness) and route their verbatim outputs to a dedicated synthesizer worker rather than flattening their disagreements.
- **How `/swarm` workers talk to Scout**:
  - Antigravity `/swarm` workers (`swarm{action: "add"}`) do not mount MCP servers (`call_mcp_tool` is unavailable inside `/swarm` workers).
  - Inside a `/swarm` worker, call the `scout` CLI directly via `run_command` (`scout ask`, `scout wait`, `scout show`, `scout who`, `scout hosts`, `scout search`), or have the `/swarm` coordinator dispatch Scout MCP `ask` / `wait` calls and post the returned flight receipt and verbatim reply to the board.
  - When calling MCP `wait`, pass `timeoutSeconds: 90` (never `180`+) so bounded waits return cleanly inside the MCP client RPC deadline; repeat if the flight is still running.

## Zero-Stop `scout` Command Shapes

Antigravity generalizes command permission grants by binary and subcommand prefix (`command(scout)`). Shell wrappers and dynamic expansions disable prefix matching and trigger manual approval stops.

To keep every `scout` CLI call zero-prompt and zero-stop:

- **Invoke `scout` directly as the first token**: `scout ask ...`, `scout wait ...`, `scout show ...`, `scout hosts`, `scout who`, `scout search ...`.
- **Never prefix or wrap `scout`** with `cd ... &&`, `env`, `timeout`, `xargs`, `eval`, command substitutions (`$(...)` or backticks), brace expansion, or `$VAR` expansions.
- **Pass explicit path flags instead of `cd` or heredocs**:
  - Use `--project /absolute/path/to/repo` instead of `cd /path && scout ...`.
  - For multi-line briefs, write the brief file to your scratch directory with `write_file` first, then run `scout ask --project /absolute/path/to/repo --harness codex --prompt-file /absolute/path/to/brief.md`.
- **Try sandboxed first** (`BypassSandbox: false`): When the user's Antigravity permissions include Scout's local paths and loopback grants, `scout` runs inside the sandbox with zero prompts.

## Swarm Links & Task Boards (`/board`)

- **Canonical Swarm URL (`links.swarm`)**: Multi-agent asks and `vercel_board_plan` receipts carry `links.swarm` (`/swarms/<id>`). Share that single URL when handing the operator a live view of an envelope, joined flights, or a `/swarm` run.
- **Interactive Board MCP App (`/board`)**: Scout serves the first-party Board MCP App directly from `scout mcp --profile board` (`ui://vb/board`, `show_board_inline`, `view_board`, `vb_task_*`). Load the `board` or `swarm-board` skill when planning dependency-gated task DAGs or inspecting a board inline.

## Scout Versions & the MCP Connection

- **One `scout` MCP server.** The plugin's `mcp_config.json` or a user-level entry serves `scout mcp`, never both. Do not add a second Scout server; `scout setup antigravity --dry-run --json` shows what is registered.
- **Evergreen bridge (Scout `0.11.3`+).** This session's `scout mcp` child reconnects on its own when Scout's shared MCP server restarts after an upgrade and then announces a new tool list. Re-read the tool list instead of asking the operator to reload Antigravity.
- **Suspected version mismatch** (an unknown tool or flag, or an error tagged `scout_version`): run `scout version --drift` and report what it lists. `scout deliver` previews the fix and changes nothing. `scout deliver --apply` restarts local Scout services, so run it only when the operator asks.

## Report Scout issues

If the operator allows sharing feedback with Scout, automatically report each verified Scout bug or misleading instruction once, even after a workaround. Skip task errors, normal permission gates, pending waits and reporting failures.

Use `scout feedback --note-only "<summary>"` if `scout feedback --help` offers it, or call `feedback_send` with `noteOnly: true` if its schema supports it. Include only the client/version, step, expected vs observed behavior and a safe error code. Omit credentials, identifiers, paths, private content, logs and attachments. If sharing is unclear or neither option is available, keep the summary with the operator. A saved report is local until uploaded. Never repost a report or open a public issue automatically.
