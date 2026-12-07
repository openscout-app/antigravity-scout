---
name: swarm-board
description: Launch and track a heterogeneous multi-agent swarm under a reusable Board Envelope with disjoint wave ownership, deterministic capability routing, inline `/board` progress, and a canonical `/swarms/<envelopeId>` URL. Use when coordinating parallel builders and reviewers across harnesses in a shared worktree or on a Vercel Board.
---

# Swarm Envelopes & Board Coordination

Run multi-agent swarms under one reusable **Envelope ID** (`planningTaskId`, stamped as `scout.plan` on every Board task) so asks, flights, sessions, and conversations all resolve to one canonical board view.

## Rules

1. **One shared worktree, disjoint file ownership per wave.** Create a linked worktree (`git -C <repo> worktree add ../<repo>-<slug> -b feat/<slug> main`) and pre-install dependencies once before parallel workers start. Never run concurrent `git commit` or package installs in parallel waves; let the final reviewer fan-in wave verify and commit cleanly.
2. **One reusable Board channel + explicit Envelope ID.** Reuse a flat self-serve channel instead of creating disposable boards per effort, and tag every task in the DAG under one `planningTaskId` (for example `env-<slug>`).
3. **Deterministic heterogeneous routing.** Declare worktree-scoped agent cards (`scout card create`) across harnesses (`claude`, `codex`, `grok-acp`, `kimi`, `antigravity`) and route wave tracks cleanly with `label-matched` capabilities (`track=<slice> -> <agent-id>`).
4. **Always return the Swarm URL and offer inline `/board`.** Pass back the `links.swarm` URL (`/swarms/<envelopeId>`) returned by Scout, and open `/board overview #<channel>` or `/board pane #<channel>` when the operator wants to watch live inside the IDE.
5. **Never handle tokens directly.** Reference credentials only via `secret_cli:<key>`, `env:<VAR>`, or `file:<path>`.

## Procedure

1. **Create worktree & install once:**
   ```bash
   git -C /path/to/repo worktree add /path/to/repo-<slug> -b feat/<slug> main
   bun install --frozen-lockfile --cwd /path/to/repo-<slug>
   ```
2. **Connect or reuse a flat Board channel:**
   ```bash
   scout integration connect vercel-board \
     --id <slug> --team <team> --board General \
     --credential secret_cli:<TOKEN_KEY> \
     --channels <slug> --self-serve <slug> \
     --roles scout,builder,reviewer
   ```
3. **Create worktree-scoped cards & declare roles:**
   ```bash
   scout card create /path/to/repo-<slug> --name <slug>-codex --harness codex --no-input
   scout card create /path/to/repo-<slug> --name <slug>-claude --harness claude --no-input
   scout card create /path/to/repo-<slug> --name <slug>-reviewer --harness codex --no-input
   scout integration role vercel-board --connection <slug> --role builder --agent <agent-id>
   scout integration role vercel-board --connection <slug> --role reviewer --agent <reviewer-id>
   ```
4. **Submit wave-gated plan under one Envelope ID (`planningTaskId`):**
   - Keep each write batch under Vercel Board's 100-item transaction cap (~3 tasks per batch); submit Wave 1 first and wire Wave 2/3 `needs` to the returned Wave 1 `taskId`s under the same `planningTaskId`.
   - Use `scout integration plan vercel-board --connection <slug> --channel <slug> --file <plan.json> --post`.
5. **Verify live claims & track progress:**
   - Run `scout integration dispatcher vercel-board --connection <slug>` to verify active leases.
   - Surface the returned `links.swarm` URL (`/swarms/<envelopeId>`) and `/board overview #<slug>` for live IDE visibility.
