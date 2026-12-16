---
name: guard
description: Contain harm, catch platform hazards, and break retry loops.
tags: [safety, budget, recovery]
---

# guard

`skills/guard/scripts/guard.sh` runs on `preToolUse` (bash) and `postToolUseFailure`.

1. Respect hard blocks on secret paths (`.ssh`, `.env`, keys), uncheckpointed destructive commands, Darwin BSD hazards (`sed -i`, `date -d`), unpruned `find ~`, and call budget ceilings.
2. Never route around a guard block with a clever shell workaround.
3. On `GUARD HARD STOP` (2 identical failures), stop retrying immediately, diagnose root cause, pivot strategy, and call `guard.sh reset` only after changing approach.
4. Surface real blockers cleanly—never swallow errors into silence.
