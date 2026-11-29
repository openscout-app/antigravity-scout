# Listener pattern

Status: design. It is not built yet.

- The operator starts one `agy`. That `agy` is the listener. Scout delivers
  asks to its address and does not start a new `agy` for each ask.
- The listener manages instance creation. For each ask it does the work,
  drives a `/swarm`, or starts a new `agy`.
- Each instance has its own address, so Scout can route to it and record a
  receipt for it.
- Other systems dispatch a message through Scout's Observer. They never call
  `agy` directly.

## Delivery routes (verified with agy 1.5.20)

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

The full design, and its parity with Scout's T3 Orchestrator adapter, is in
Scout's
[`docs/antigravity-listener.md`](https://github.com/openscout-app/scout/blob/main/docs/antigravity-listener.md).
