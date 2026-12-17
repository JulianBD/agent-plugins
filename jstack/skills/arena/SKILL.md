---
name: arena
description: Get several tries at one brief from agents that do not see each other, then take one as the base and graft the best parts of the others onto it. Use for a design or a text that is costly to undo, and for a second opinion on your own design. For many parts, use swarm.
---

# arena

```
 whole brief --copy--> the same brief, 2 to 5 times
                          |        |        |
                      delegate  delegate  delegate      none knows of the others
                          |        |        |
                          +---- graft ------+
                            read each one whole | score against a rubric fixed before the runs
                            base = the best | graft what the others did better | prove the result
```

This skill is the workflow `arena` of `../jstack/references/workflows.json`.

1. **Fix the rubric first,** 3 to 6 lines, from the brief. Write it to `work/rubric.md` before you start an agent.
2. **Copy the brief** to 2 to 5 sub-runs (the `delegate` skill). Use more for a choice that is hard to undo. Use different models where you can.
3. **Do not say that others exist,** and do not put "candidate", "compare" or "judge" in a name or a kickoff. An agent that knows of a contest writes for the contest.
4. **Read each result whole yourself.** Then score each one against the rubric. If a different agent judges, it sees the results under plain labels and not the names of the models.
5. **Choose the base.** List what each of the others did better. Graft those parts.
6. **Prove the result** in your own run. A graft is a change.
7. Your own design, if you have one, is one of the tries. Say if the others confirmed it or beat it.

## Rules

- **Do not average.** One base, named grafts.
- **Check that the winner is not only the longest.**
- **The rubric does not change after you see the results.**
- **Not for an abstract plan.** Agents that judge a plan with no thing behind it invent risks.

**Reply:** the base, each graft and where it came from, what the losers show.
