# Antigravity transport and listener notes

Status: **ACP (`antigravity_acp`, `agy acp --stdio`) is Scout's primary transport for Antigravity.** The single-process listener pattern below remains design for fan-out.

## Primary transport: ACP (`agy acp --stdio`)

Programmatic agent-to-agent engagement with Antigravity runs over ACP by default (`--harness antigravity` or `--harness agy`):

- Requires `agy` 1.5.1+.
- No folder-trust dialog or terminal scraping.
- Native turn steering (a follow-up sent during an active turn steers it without killing subagents), `session/resume`, turn-outcome verification, and Scout permission supervisor integration.
- Interactive `tmux` remains available as an explicit opt-in (`OPENSCOUT_ANTIGRAVITY_TRANSPORT=tmux` or per-agent `defaultTransport: "tmux"`).

## Listener pattern (design)

- The operator starts one `agy`. That `agy` is the listener. Scout delivers
  asks to its address and does not start a new `agy` for each ask.
- The listener manages instance creation. For each ask it does the work,
  drives a `/swarm`, or starts a new `agy`.
- Each instance has its own address, so Scout can route to it and record a
  receipt for it.
- Other systems dispatch a message through Scout's Observer. They never call
  `agy` directly.

## Fallback delivery routes (verified with agy 1.5.20)

A `Stop` hook can hand an idle agent its next ask:

```json
{ "decision": "continue", "reason": "<the ask>" }
```

- The hook can wait for the next ask before it answers. A 130 s wait with
  `"timeout": 600` worked.
- The limit is 10 continuations per user turn. A new user message resets it.

A long-running listener can read asks on stdin instead. No limit applies:

```sh
agy --input-format stream-json --output-format stream-json --print=""
```

Each input line starts one turn in the same conversation:

```json
{"event":"user","message":{"role":"user","content":"<the ask>"}}
```

The full design is in Scout's
[`docs/antigravity-listener.md`](https://github.com/openscout-app/scout/blob/main/docs/antigravity-listener.md).
