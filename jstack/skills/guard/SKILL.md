---
name: guard
description: Set a point to return to before work starts, and name the actions that need the person - a delete, a push, a message, a write outside what the run owns. Use at the start of each strict run and before any step that cannot be undone.
---

# guard

```
 whole brief ---> checkpoint: git rev-parse HEAD, git status --short | wc -l
                  fences:     "Owns" in the brief; never: secrets, a force push, a delete with no copy
             ---> row: kind decision, says "checkpoint at <commit>, n files not committed"
 a step that cannot be undone ---> ask, with the exact text, --blocks done
```

1. **Checkpoint.** In a git folder, record the commit and the count of files that are not committed, in a row. If the work will change files that are not committed, copy them to `work/before/` first.
2. **Owns.** Read "Owns" in the brief. A write outside it needs a new line in the brief, and a row that says why.
3. **Look before a delete or an overwrite.** List the target. If it holds work that is not in the checkpoint, stop. List a folder of copied files before you write into it: a file with a common name can be part of the copy.
4. **Cannot be undone:** a force push, a delete outside the run, a deploy, a message to a person, a publish. Put each on the desk as an ask with the exact command or text, and go on with other work.
5. **A guard that stops you is right until the person says not.** Do not reach the same end by a second road.

## Rules

- **Never read a key, a token or an `.env` file.**
- **Proceed on what can be undone.** A question about a change that `git checkout` reverses wastes the person's turn.
- **A move to the trash is not a delete.** Use it where it exists.
- **`prove` lists each file added, deleted or changed outside "Owns"** since the run opened. Explain each one in a row, or put it back. The folder of the run is always yours to write.

**Reply:** nothing of its own. The checkpoint is a row.
