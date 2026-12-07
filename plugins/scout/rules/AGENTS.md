# Scout in Antigravity & `/swarm`

Scout is part of your default multi-agent and `/swarm` toolkit. Whenever work crosses repositories, benefits from external coding-agent harnesses or specialist models, or runs across mesh hosts, fold Scout into the plan alongside native Antigravity tools.

## Antigravity ACP as Primary Transport

Scout drives Antigravity programmatically over the Agent Client Protocol (`agy acp --stdio`) by default when any agent or operator targets `--harness antigravity` (or `--harness agy`).

- Responsible programmatic agent-to-agent interaction over ACP is supported with no artificial pacing or terminal scraping.
- ACP gives Scout native turn steering (a follow-up during an active turn steers it without killing subagents), `session/resume`, turn-outcome verification, and Scout permission supervisor integration (requires `agy` 1.5.1+).
- Interactive `tmux` stays available only as an explicit opt-in (`OPENSCOUT_ANTIGRAVITY_TRANSPORT=tmux` or per-agent `defaultTransport: "tmux"`).

## Swarm, Board Envelopes & Specialist Preferences

- **Pair native `/swarm` workers with Scout specialists**:
  - Use native `/swarm` `model` pins for models inside Antigravity's pool.
  - Reach other harnesses, models, and launch profiles through Scout: a harness and model (`--harness codex --model <model>`, `--harness claude`, `--harness antigravity`, or MCP `harness` and `model`), Scout's launch profiles (`--profile fable|kimi|grok|opus`), crew slots (`--role <slot>`), and remote mesh hosts (`--on <host> --project <path-on-host>`). `scout runtimes` lists what is ready.
- **Always surface the Swarm URL & inline `/board`**:
  - Whenever work fans out into swarm mode (explicitly through a Board plan/envelope or implicitly through joined child flights), return the canonical `links.swarm` URL (`/swarms/<envelopeId>`) alongside `links.work` so the operator can track the full swarm in one view.
  - Use the bundled `scout_board` MCP App (`/board`, `show_board_inline`, `view_board`) when the operator wants to view or act on a live Vercel Board inline in chat or in the side pane.
- **Reviews & second opinions**: When asked for a product, design, or architecture review in `/swarm`, run independent reviewers in parallel (such as a native `/swarm` worker plus a Scout flight to another harness) and route their verbatim outputs to a dedicated synthesizer worker rather than flattening their disagreements.
- **How `/swarm` workers talk to Scout**:
  - Antigravity `/swarm` workers (`swarm{action: "add"}`) do not mount MCP servers (`call_mcp_tool` is unavailable inside `/swarm` workers).
  - Inside a `/swarm` worker, call the `scout` CLI directly via `run_command` (`scout ask`, `scout wait`, `scout show`, `scout who`, `scout hosts`, `scout search`), or have the `/swarm` coordinator dispatch Scout MCP `ask` / `invocations_wait` calls and post the returned flight receipt and verbatim reply to the board.
  - When calling MCP `invocations_wait`, pass `timeoutSeconds: 90` (never `180`+) so bounded waits return cleanly inside the MCP client RPC deadline; repeat if the flight is still running.

## Zero-Stop `scout` Command Shapes

Antigravity generalizes command permission grants by binary and subcommand prefix (`command(scout)`). Shell wrappers and dynamic expansions disable prefix matching and trigger manual approval stops.

To keep every `scout` CLI call zero-prompt and zero-stop:

- **Invoke `scout` directly as the first token**: `scout ask ...`, `scout wait ...`, `scout show ...`, `scout hosts`, `scout who`, `scout search ...`.
- **Never prefix or wrap `scout`** with `cd ... &&`, `env`, `timeout`, `xargs`, `eval`, command substitutions (`$(...)` or backticks), brace expansion, or `$VAR` expansions.
- **Pass explicit path flags instead of `cd` or heredocs**:
  - Use `--project /absolute/path/to/repo` instead of `cd /path && scout ...`.
  - For multi-line briefs, write the brief file to your scratch directory with `write_file` first, then run `scout ask --project /absolute/path/to/repo --harness codex --prompt-file /absolute/path/to/brief.md`.
- **Try sandboxed first** (`BypassSandbox: false`): When the user's Antigravity permissions include Scout's local paths and loopback grants, `scout` runs inside the sandbox with zero prompts.
