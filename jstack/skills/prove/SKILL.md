---
name: prove
description: Have the tool check a candidate before any claim that work is done, fixed, live or correct - it runs the done checks of the brief, finds each quotation on its lines again, fails a debt that is due, and writes the proof page. Use at the end of each run and after each change that follows a proof. An old proof does not cover a new change.
---

# prove

```
 candidate ---> desk.mjs prove "<run>"
                 run:  each command of "Done means"         pass | fail
                 see:  each file for its words              pass | fail
                 you:  what only the person can tick        pass | waits
                 rows: each quotation on its lines again    pass | fail (stale or wrong)
                 debts due, concerns open, asks that block  fail | open | waits
                 files added, deleted or changed outside "Owns"   warn
           ---> proof.md, and the status of the brief: open | waiting | proved | unchecked
```

The tool is `../jstack/scripts/desk.mjs`. No agent writes `proof.md`, and thus the page holds no opinion.

1. **Before the tool, check the real thing yourself.** Run the feature, read the value that was stored, open the page that was made. If a check passes with no effort, doubt the way you looked before you trust the result.
2. **Make the check able to fail.** Break the thing on purpose once and see the check fail. Confirm first that your break changed the file. A check that cannot fail proves nothing.
3. **Do the last step.** If the proof comes down to a finite computation, a count or a build, run it and keep the output. Do not stop at "it reduces to".
4. **Run `desk.mjs prove "<run>"`.** Read each line that is not `pass`.
5. **For a fail:** fix the work, not the check. If the check is wrong, change it in the brief, write a row that says why, and tell the person.
6. **Run it again after each change.** A proof is stale when a row or the brief is newer than it, and `show` refuses a stale proof in a strict run. The scope line compares the workspace with the list of files that `open` took, so a file that you put back leaves the warning.

## Rules

- **Four words for a result:** `pass`, `fail`, `waits`, `not run`. A check that did not end in its time is `not run`, and it keeps the run from `proved`. `--timeout <seconds>` sets the time, and 300 is the default.
- **Do not hand the person a check that you can run.** A `you:` line is for what only eyes can judge.
- **`proved` is the tool's word.** Until the tool prints it, the work is a candidate, and you say "candidate".
- **A loose run with no checks proves nothing.** Its status is `unchecked`, and its proof page says so.
- **Open concerns stay on the page.** A result with a concern is handed on with the concern.

**Reply:** the tool's last line, as it is.
