---
name: swarm
description: Cover many parts at one time - split a whole brief into parts that share no file, give each part to a delegate in its own sub-run, then merge the results into one candidate with one account of what is missing. Use for one check over many folders, many sources to read, many files to change the same way. For several tries at one thing, use arena.
---

# swarm

```
 whole brief --split--> part a | part b | part c       no file in 2 parts
                          |        |        |
                      delegate  delegate  delegate      each in sub/<part>/, at one time
                          |        |        |
                          +---- merge ------+           1 candidate: pass | issues | not run, for each part
```

This skill is the workflow `swarm` of `../jstack/references/workflows.json`: `split`, then `delegate` for each part, then `merge`.

1. **Is a script enough?** A deterministic tool beats a swarm. If one loop does the job, write the loop.
2. **Split along a seam.** A part is a folder, a source, a slice of a list. Write the list of parts, and check that no path is in 2 parts.
3. **Do the first part yourself,** by hand. What you learn goes in each brief as "known".
4. **One sub-run for each part** (the `delegate` skill), with the same done checks and its own "Owns". Start them in one message.
5. **Wait for all of them.** Do not do a part's work while its delegate runs.
6. **Merge.** Run `prove` on each sub-run. Write 1 row for each part: `pass`, `issues` or `not run`. A part that did not report is `not run`.
7. **Check the whole** with the done checks of your own brief.

## Rules

- **A gap is not a pass.** 9 of 10 parts is "9 pass, 1 not run".
- **Size the swarm to the seams,** not to what the machine can run.
- **Keep summaries, not outputs,** in your own context.

**Reply:** the parts, the count for each result, the gaps.
