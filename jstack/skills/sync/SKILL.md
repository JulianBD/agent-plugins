---
name: sync
description: Take what the person wrote on the desk - answers to asks and verdicts on rows - and act on each one before other work. Use first in each turn, when the person says sync or desk, and after the person says they answered.
---

# sync

```
 the person, in Obsidian:  answer: yes          verdict: deny
                                 |                    |
 desk.mjs sync  ---------------->+--------------------+
   an answer   -> the ask is settled; rule/<name>.md holds from then on
   accept      -> the row stands
   deny        -> the row is out, and its words do not come back in any run
   words where the ask took yes or no -> printed as words; the ask is settled; act on the words
   a bad verdict -> printed; the person fixes the cell
   a changed cell -> printed as a change; the rule of a changed answer is written again
```

1. Run `node ../jstack/scripts/desk.mjs sync`.
2. **For each answer:** do what it settles. If it ends a block, go on with the blocked work.
3. **For each `deny`:** read the note beside it. A deny can mean 3 things: the statement is false, it has no evidence, or the thing it names must be undone. With a note, act on that meaning, and write a row that says what now stands. With no note, do not guess: write 1 row of kind `concern` that says the deny waits for a note, and go on with other work. Do not argue for the row in the chat.
4. **For each `accept` of a lesson:** the tool writes it as a rule in `Desk/rule/`. Use the `correct` skill to move it up from prose when it returns.
5. **For a deny of a row that closed a debt or a concern:** the tool opens that row again. Treat it as open.
6. **For an answer in words,** do what the words say. The person owes no second answer. **For a bad verdict,** tell the person the file and the value in 1 line.
7. Read `Desk/rule/` when a run starts. An answer from an earlier run holds.
8. A run is `done` when the tool proved it, no ask is open, and each claim, decision and lesson has a verdict. `sync` sets that word. You do not.

## Rules

- **Never write `answer` or `verdict` from your own reading.** The one exception: the person answers in the chat. Then copy their exact words into the cell, and say that you did.
- **A denied statement does not come back in new words.** The tool finds the same words. You must find the same claim.
- **An answer is not a pick to argue with.** If an answer makes the work impossible, say so once, as an ask.

**Reply:** what the person settled, in 1 line, then the work.
