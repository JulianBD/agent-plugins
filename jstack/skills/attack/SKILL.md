---
name: attack
description: Have a different agent try to break a proved candidate, with the brief and the files and without your account of the work. A finding counts only with a run that shows it, and each later pass must bring a test that did not run before. Use before a result that is costly to undo goes to the person, and when the person says attack, audit or stress test.
---

# attack

```
 brief + proved candidate  --(no trace, no summary of yours)-->  a different agent
     tests, cheap first:  the dead ends of the run | a known case | an adversary that it builds | does it prove too much?
                          the order of choices | the fine print of each tool used | an extreme case
     each finding: the command, what it printed, what the brief needs
 ---> you run each command again ---> kept (it breaks the brief) | dropped (why)
 ---> rows of kind attack, each with --test <a name that is new in this run>
```

In the traces, an error died fast where a cheap test stood ready, and the cheap tests were these. The long audits that derived the same chain again found nothing after their first passes, and no run had a rule for when to stop. Thus the stop rule here is in the tool: a test name runs once.

1. **Write first the result that drops the candidate:** 1 row of kind `decision` that names what the attack must show for the work to go back to `shape`. An attack that can only lead to a repair in place is half of an attack.
2. **Brief the attacker** with the `delegate` skill. Give it the brief, the paths of the files, and the `says` of each dead end of the run as a test to try on the kept candidate. Do not give it the other rows, the proof page, or your view of where the weak point is.
3. **Its task:** "Break this. Prove each finding with a run on the real files: a failing command, a counterexample, output that the brief forbids. Leave out what you did not run: style, names, risks that need a later change to matter. No finding is a valid result."
4. **Run each finding again yourself.** Keep it when the output shows the failure and the failure breaks the brief. Drop the rest and say why.
5. **Write a row of kind `attack` for each test,** passed or failed, with `--test`. A kept finding also gets a row of kind `concern`.
6. **A second pass names new tests.** If you cannot name one, stop.

## Rules

- **You cannot attack your own work.** A second look by the agent that built it is not an attack.
- **An attack that could not finish is `not run`.** It is not a pass.
- **A failed attack is not a proof.** Say "n tests found no fault", not "it holds".
- **Fix nothing here.** Report. The fix is `work`.
- **Show the dropped list.** The person can overrule you.

**Reply:** kept findings, dropped count with reasons, the tests that ran.
