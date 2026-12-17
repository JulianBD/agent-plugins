---
name: eval
description: Try a skill or a rule change blind against the version before it - the same plain task for both, agents that do not know of a trial, checks fixed before the runs, and a reading of what each agent did from its session file, not from its report. Use before you keep a new skill, a changed skill, or someone else's skill.
---

# eval

```
 fixed before any run:   the 2 versions | the tasks | the checks | the rule for "keep"
        |
 control: the skill before        change: the skill after          the same task, the same model
        |                                |
     agents that think it is real work, in folders with plain names
        |
 checks by program first ---> then 1 judge, a different model, plain labels
 session files ---> did the agent open the skill? what did it read?
        |
 keep | trim | drop
```

An agent that knows it is in a trial acts another way. Each rule below follows from that.

1. **Write these down first,** in `work/trial.md`, before a run:
   - the 2 versions, and 1 to 3 tasks that a person gives in real work
   - the checks, and which runs you leave out and why
   - the result that means "keep"
2. **Add a task that the change must not touch,** if the change can make a skill fire where it has no use.
3. **Plain folders, plain prompts.** No "eval", "test", "judge", "score", "candidate" or "compare" in a path or a prompt that an agent sees. Do not ask an agent which skills it used.
4. **Run each side 2 times or more** where one run can flip the result.
5. **Check by program first.** Use a judge only for what no program scores. The judge sees plain labels, and both orders.
6. **Read the session files.** A skill that the agent did not open did not act. Count each run that you started, also the ones that went wrong.
7. **Read each output yourself.** If you and the judge differ, doubt the rubric first.
8. **Decide by the rule that you wrote in step 1.** A gap inside the spread is "no difference", and "no difference" means drop the longer text.

## Rules

- **The rule for "keep" does not change after the runs.**
- **Scale the trial to the change.** A typo needs none.
- **Report each run,** and each one that you left out.

**Reply:** the versions, the checks, the result for each run, keep, trim or drop.
