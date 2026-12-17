---
name: profile
description: Read the history of many sessions for problems - each a gap between what the person asked and what came back, in 1 sentence with 1 witness - then ask why 3 times and group the answers under the 12 responsibilities. Use when the same corrections return, before a change to the stack, and every few weeks. Read only on the history.
---

# profile

```
 sessions, runs, rules ---> find:  1 line = 1 problem = 1 sentence | path:line
                            why:   3 answers for each problem, each alone
                            group: each answer under 1 of the 12 responsibilities
                       ---> counts for each responsibility, against the last profile
                       ---> the 3 that grew: to correct
```

The 12 responsibilities and their counts from the first profile are in `../jstack/references/responsibilities.json`. That profile is the base. A new one adds to it and does not start again.

1. **Say what you read** and what you leave out. Never read keys, tokens or `.env` files. Stay in the folders that the person names.
2. **Find.** A problem is one of these: a wrong result, work not done or half done, more than the ask, a dropped limit, a false claim, a question that a file answers, a made-up fact or path. Search for the person's pushback ("no", "I said", "again", "stop", "not what"), then read around each hit. Use 1 reader for each slice of history, and give each reader a file of its own.
3. **Form.** 1 line for a problem: 1 sentence with 1 clause, the subject "agent", then ` | ` and the place where the gap shows. Never 2 problems in 1 sentence. The same problem in 5 sessions is 5 lines.
4. **Check each witness** with the tool: a row with `--evidence` and `--quote`.
5. **Why.** For each problem, 3 answers to "why is this bad for the person", each written with no sight of the others.
6. **Group** each answer under 1 responsibility. An answer that fits none goes in a list of its own. Do not make a 13th group before the person sees that list.
7. **Count,** by a command, and set the counts beside the base.
8. Put the counts and the 3 groups that grew on the review page. Use `correct` for those.

## Rules

- **Find, do not fix.** No remedy in a problem line.
- **A report of an earlier agent is a claim.** The witness is the session line.
- **An old run is prior art to cite,** not a base to copy.
- **The person's wording of a problem wins over yours.**

**Reply:** problems found, files read of the total, what you did not cover.
