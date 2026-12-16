---
name: frame
description: Align intent, scope, and runtime environment before acting.
tags: [alignment, environment]
---

# frame

Run `skills/frame/scripts/frame.sh` before mutating files on a new task.

1. Pick the lightest `brief.mode` that fits: `explore` (loose thinking, `/prove` optional), `writing` (voice/taste focus), `research` (citation witnesses), or `strict` (code/ops).
2. Read `.env` from `.workloop/store.json`—never guess OS, BSD vs GNU flags, Bash version, or PATH tools.
3. Record `brief.goal`, `brief.non_goals`, `brief.deliverables`, and `brief.verify_cmds` via `state.sh set`.
4. Put genuine ambiguity, taste, or design forks into `asks[]` (rendered to `you.txt`). Never guess silently or run serial chat interrogations.
