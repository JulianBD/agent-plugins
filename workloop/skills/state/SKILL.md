---
name: state
description: Maintain central JSON store and derived WxH plaintext views.
tags: [state, views, memory]
---

# state

All shared state lives in `.workloop/store.json`. Views (`views/*.txt`) are read-only 2D projections rendered by `skills/state/scripts/state.sh`.

1. Never hand-edit `views/*.txt`. Mutate `.workloop/store.json` via `state.sh set`, then run `state.sh render`.
2. On `/sync`, run `state.sh sync` to move answered slots from `you.txt` into `.rules.taste[]`, flag contradictions, and re-render.
3. Resize any viewport live with `state.sh viewport <view> <WxH>` (default `60x60`; use `40x14` for HUD, `80x30` for proof).
4. Keep chat replies to 1–3 lines pointing to `views/*.txt`. When delegating, pass `.brief` and `.rules`.
5. Use `state.sh alloc-id <prefix>` for parallel worker IDs to prevent collisions.
