---
name: survey
description: Find out what is true of the machine and the workspace before you act on a guess - the system and its tool flavors, the tools on the path, the conventions of the folders you will write in, and how like work was done here before. Use before the first command on a machine, and before you write in a folder that is new to you.
---

# survey

```
 brief ---> machine    work/machine.md, which desk.mjs open wrote from commands
            workspace  README.md and AGENTS.md of each folder on the path
            neighbors  2 finished examples of the thing you will make
            prior art  what in the workspace does this job now
        ---> inventory: each fact with the command or the place that showed it
```

Most wrong commands come from a system that the agent took for another. Most wrong formats come from a folder whose examples the agent did not open.

1. **Machine.** Read `work/machine.md` of the run. The tool wrote it from commands when the run opened. It holds the system, the shell, the flavor of `sed`, `date` and `grep`, the git state, and the tools on the path. For a fact that it lacks, run the command. Do not recall it.
2. **Folders.** Read the `README.md` and the `AGENTS.md` of each folder that you will write in, from the root down.
3. **Neighbors.** Open 2 finished examples of the kind of file that you will make. Copy their form.
4. **Prior art.** Search for what does this job now. If a script, a skill or a note does it, the work is a change to that, not a new thing.
5. Write each fact with what showed it. Mark what you did not check.

## Rules

- **A fact has a witness.** "macOS" is a guess. "`uname -s` printed Darwin" is a fact.
- **Do not ask the person what a command answers.**
- **Say what you did not look at.** A survey of 3 folders does not speak for the fourth.

**Reply:** 1 line. In a run, the inventory is `work/inventory.md`.
