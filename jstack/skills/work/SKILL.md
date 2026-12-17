---
name: work
description: Turn a whole brief into a candidate, one unit at a time - state what you expect, make the smallest change, check it on the real thing, keep it or put it back, and write a row. Holds the rules for debts, dead ends and when to stop. Use after the gate passes, for any work that writes files, attended or not.
---

# work

```
 whole brief
     |
     v      +--------------------------------------------------------------+
  next unit | expect -> smallest change -> check on the real thing         |
     ^      |    pass: keep, row (decision or claim, with evidence)        |
     |      |    fail: put back, row (dead end, --reason same.words)       |
     +------+    assumed a step: row (debt, --due prove)                   |
            +--------------------------------------------------------------+
  stop: the done checks pass  |  the "Stop" rule of the brief  |  the tool prints "stuck"
```

The tool is `../jstack/scripts/desk.mjs`. The `log` skill has the form of a row.

1. **Cut the work into units** that each end in a check. Put the riskiest unknown first, and the check before the thing it checks.
2. **Start from the "Start from" of the brief.** Test each proposal on the "Test case" before you build on it.
3. **For each unit:** write what you expect. Make the smallest change. Run the check on the real thing. Keep the change if it moved the work, and put it back if it did not.
4. **Write a row** for each unit that you keep, each attempt that you stop, and each choice between 2 ways.
5. **An assumed step is a debt.** "Assume the lemma", "port later", "accept for now", "the simple case first": write a row of kind `debt` with `--due`. `prove` fails while a due debt is open.
6. **A stopped attempt names its reason** in short words joined by dots. When the same reason stops a later attempt, use the same words. At the third, the tool prints `stuck`: use the `stuck` skill. The tool refuses a fourth until a row states the obstacle.
7. **After "this works", write what it still owes.** In the traces, 11 of 12 announced gains were lost inside the stage.
8. **A side find** that serves the goal is yours to fix. One that does not is a row of kind `concern`, and the work returns to the brief. A result that goes past the brief is a row of kind `claim` for the person: do not drop it as a likely error.
9. **Stop** by the brief. If the work cannot be done, the rows of the attempts are the result. Do not weaken a done check to pass it.

## Rules

- **Smallest change.** A change that "can help" and that no check asked for goes back.
- **Bulk goes to a subagent** (the `delegate` skill). Keep its short account, not its output.
- **Do not narrate in the chat.** While the work runs, the rows are the record.
- **Write the tool before the tenth edit by hand** (rule `lever`).

**Reply:** none until the work stops. Then use `prove`, then `show`.
