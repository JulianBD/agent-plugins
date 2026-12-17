---
name: pause
description: Stop a run cleanly so that an agent with no memory of it can go on - finish or back out of the unit in hand, make the work durable, and write the resume note. Use when the person says pause or stop, before a context reset, and before the session ends with work open. "Keep going" never starts a pause.
---

# pause

```
 in flight ---> finish the unit, or put it back
                commit as "wip:", or copy to work/      (nothing that cannot be undone)
                resume.md:  type Resume
                  ## Where it stopped     the unit, and the last row
                  ## What is proved       from proof.md, with its time
                  ## What is only in my head   each thing, written out
                  ## First action         1 command or 1 file to open
                  ## Do not               what looks right and is wrong
```

1. **Stop at a boundary.** Finish the unit in hand or put it back. Start nothing. Stop each subagent.
2. **Make it durable.** Commit work in progress as one `wip:` commit if the person permits commits here. If not, leave the files and list them. Do not push.
3. **Run `prove`,** so that the note cites a proof with a time.
4. **Write `resume.md`** in the run with the 5 headings of the picture. Write debts and concerns as rows, not in the note.
5. **Run `show`.**

## Rules

- **What is in your head and not in a file is lost.** The third heading is the reason for the skill.
- **Point at rows. Do not copy them.**
- **A pause is not a report of success.** The status of the brief stays as the tool set it.

**Reply:** where it stopped, whether the tree is clean, the first action.
