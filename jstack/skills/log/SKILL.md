---
name: log
description: The form of a row on the desk - one note for each decision, claim, dead end, debt, concern, attack or lesson, with its evidence as a place and the words at that place. Use whenever a skill says "write a row", and to read a run's rows in order.
---

# log

```
 desk.mjs row "<run>" <name> --kind <kind> --says "25 words or fewer" [--why "..."]
          [--evidence path:line | path:first-last] [--quote "words on those lines"]
          [--reason a.b] [--due prove|<date>] [--test <name>] [--closes <row>]

 kind       says                               the tool needs       the person
 decision   what was chosen or done            -                    judges
 claim      what is now true, with its place   --evidence, always   judges
 lesson     what a later run does another way  -                    judges
 dead end   an attempt that stopped            --reason             reads
 debt       a step assumed or put off          --due                reads; prove fails when due
 concern    a doubt that stays open            -                    reads; shown first on the review
 attack     a test of a proved candidate       --test, new each time   reads
```

A row is one note in `row/`. Its name is short words joined by dots, and no word has 1 letter: `cause.found`, `header.kept`.

1. Write a row when you choose between 2 ways, finish a unit, stop an attempt, assume a step, or find a doubt. Do not write one for each action.
2. `--says` is what a teammate needs to hear, in plain words. `--why` is the reason in plain words, not the name of a rule.
3. `--evidence` is a place inside the workspace: a file, a file and line, or a range. The path starts at the workspace root or at the folder of the run. The tool refuses a command, a web address and a place outside the workspace. With `--quote`, the tool finds the words on those lines and refuses the row if they are not there. Copy the words from the file. Do not type them from memory.
4. To end a debt or a concern, or to correct a row, write a new row with `--closes <name>`. The name is a row of the same run. If the person denies the row that closes, the closed row opens again.
5. To read a run: `desk.mjs rows "<run>"` prints its rows in order of time, 1 line for each. The time of a file is not the time of its row.

## Rules

- **A row is never changed.** The tool refuses a second write to one name.
- **Evidence is a place, not a paragraph.**
- **`check`, `verdict` and `note` are not yours.** `note` is the person's reason beside a verdict.
- **The same reason has the same words.** The count that finds a loop needs that.
