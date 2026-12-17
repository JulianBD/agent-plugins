---
name: blast
description: Find what else a small-looking change can break, and prove by a run the one fact that makes it safe. Use before a change to a shared file, a format, a name that others read, a script that other skills call, or a layout.
---

# blast

```
 the change ---> who reads this?    grep for the name, the path, the format, the field
                 who writes it?     1 writer, or more
                 what is stored in the old form?
            ---> the readers | the one fact that makes the change safe | the run that shows the fact
```

1. **Name what changes** as others see it: a path, a field, a format, an exit code, a file name.
2. **Find each reader.** `grep -rn` for the name through the workspace, and through the skills and the rules that are text. A reader in prose is still a reader.
3. **Find what is stored in the old form.** Notes, rows and fixtures that a new reader will meet.
4. **State the one fact** that the change is safe because of: "no file outside `x/` names this path".
5. **Prove the fact with a run** and keep the command.
6. If the fact is false, list what breaks. Change the readers in the same piece of work, or write a debt.

## Rules

- **"It is a small change" is not the fact.**
- **A rename is a change to each reader.**
- **Do not widen the change to make it safe.** Report, and let the brief decide.

**Reply:** the count of readers, the fact, the command.
