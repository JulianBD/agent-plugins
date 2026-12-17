---
name: sharpen
description: Make a brief deeper, not larger, before work on a hard problem - fix the statement, name what an expert starts from, put a known case in it, and name a check that is not you or the person. Use when the brief is thin for the stakes, and for any problem with no known method. Skip for plain edits.
---

# sharpen

```
 brief ---> the same brief, with
            Not this     what is not an answer
            Start from   1 concrete thing, not a list to read
            Test case    a known case that each proposal must agree with
            Done means   a check that neither you nor the person is
            My reading   the side taken first, why, and what changes it
```

The ground is a study of 10 traces of a model on open problems. A part that started from one concrete method reached in 1 stage what took the first part 31. A known case in the statement stopped 40 or more proposals in one run. No prompt said when to stop, and no run stopped its audit by a rule. This skill puts those 4 things in the brief.

1. **Statement.** Read the brief as someone who wants to answer a different, easier question. Close each such door in "Not this".
2. **Fit.** Name the standard tool for this kind of problem. If the statement is wider than the tool's own conditions, say so in "My reading".
3. **Start.** Say what a person at the top of the field starts from: the raw data, the failing case, the one paper, the earlier run. Put 1 item in "Start from".
4. **Test.** Put in "Test case" a case with a known answer: the extreme case, the small case, the fact that the result cannot contradict.
5. **Check.** Add to "Done means" a check that a program runs. If none exists, write an ask, or use the `checker` skill first.
6. **Side.** If 2 answers are open, write which side you try first, the reason, and what changes it.
7. **Stop.** Say in "Stop" how many passes of checking are enough, and what comes back with no answer.
8. Run the gate again.

## Rules

- **Deeper, not larger.** Add no deliverable. If the brief grows a new piece of work, take it out.
- **Leave taste to the person.** A choice that a run can settle goes to `prototype`. A choice that only taste settles goes to `ask`.
- **One start, not a reading list.** You can make the list yourself, and a list did not help a run in the traces.

**Reply:** the lines that you added, each in 1 line, and the brief's path.
