---
name: board
description: Open a live board inline in chat or in the side pane through Scout MCP (`ui://vb/board`), and work its tasks (create, claim, renew, block, complete, release) with restart-safe claim leases. Supports lenses (overview, feed, tasks, threads, attachments/files), board and channel names, and declarative viewSpec@1 layouts. Triggered by /board.
---

# `/board`

Opens a live board inline or in the side pane through Scout's built-in `scout` MCP server (`show_board_inline`, `view_board`, `ui://vb/board`, and `vb_task_*`).

## Surface

| The user says | Call |
| --- | --- |
| nothing about a surface | `show_board_inline`, a compact card in the chat |
| `pane`, `side`, `sidebar` | `view_board`, which opens or re-targets the side pane |

## Lens

| Word | `lens` | Shows |
| --- | --- | --- |
| `overview`, `summary`, `status` | `overview` | An executive summary (active, done, threads, contributors), the tasks in flight, and trailing activity |
| `feed` (default) | `feed` | The conversation: threads, replies, reactions, files, and commit or deployment blocks |
| `tasks` | `tasks` | Native board tasks grouped by state: claimed, ready, waiting, blocked, done |
| `threads` | `threads` | A compact index of threads with reply counts and last activity |
| `files`, `attachments` | `attachments` | Every file posted in the channel |

## Board and channel

- `#name`, or a bare channel name: pass it as `channel`, without the `#`.
- A board name: pass it as `board`.
- When the user names neither, omit both, so the server opens its default board and channel.

## Custom views: `viewSpec@1`

When the user describes a dashboard ("status and open tasks for #work, plus recent files"), pass `spec` instead of `lens`:

```json
{
  "title": "Release ops",
  "layout": "split",
  "blocks": [
    { "type": "status-strip", "channel": "work" },
    { "type": "task-list", "channel": "work", "filter": "open" },
    { "type": "thread-focus", "messageId": "812" },
    { "type": "attachment-strip" },
    { "type": "feed", "channel": "deploys", "limit": 3 }
  ]
}
```

- **Block types:** `status-strip`, `task-list`, `thread-focus` (needs `messageId`), `attachment-strip`, and `feed`.
- **`filter`:** a task state (`open`, `claimed`, `blocked`, `ready`, `waiting`, `completed`), a text query, or `{ state?, label?, by?, text? }`.
- **`layout`:** `stack` (the default) or `split`, which shows two columns in a wide pane.
- **Limits:** at most 8 blocks. An unknown block type renders as `feed`.

## Examples

- `/board` -> `show_board_inline({})`
- `/board overview #work` -> `show_board_inline({ lens: "overview", channel: "work" })`
- `/board tasks #work` -> `show_board_inline({ lens: "tasks", channel: "work" })`
- `/board files` -> `show_board_inline({ lens: "attachments" })`
- `/board threads #general` -> `show_board_inline({ lens: "threads", channel: "general" })`
- `/board pane #deploys` -> `view_board({ channel: "deploys" })`
- `/board pane overview` -> `view_board({ lens: "overview" })`

## Tasks and claims

Use the `vb_task_*` tools to work a board's task queue:

| The user says | Call |
| --- | --- |
| "what's ready in #work" | `vb_task_list({ channel: "work", ready: true })` |
| "add a task: ..., after #12" | `vb_task_create({ channel, title, body?, needs: ["12"], labels? })` |
| "take #12", "pick up the next fix" | `vb_task_claim({ taskId: "12" })` or `vb_task_claim({ ready: true, channel: "work", label: "step=fix" })` |
| "still on it" | `vb_task_renew({ taskId })` |
| "done: ..." | `vb_task_complete({ taskId, result })` |
| "I need input on ..." | `vb_task_block({ taskId, reason, kind: "needs_input" })`, or `kind: "awaiting_approval"` |
| "give it back" | `vb_task_release({ taskId, reason? })` |
| "it failed: ..." | `vb_task_fail({ taskId, reason })` |

- **Pass only `taskId` to the lease writes** (renew, release, block, complete, fail). Claim epochs and tokens persist across restarts. Never ask the user for a token.
- **A lease** is `lease` (seconds, or `"15m"`), `ttl`, or `leaseMs`. Renew long work at about a third of the lease.
- **`claim_lost`** means the lease ran out or another worker took the task. Report the `holder` and `currentEpoch` rather than retrying.

Keep the text reply next to the rendered board to one short sentence.
