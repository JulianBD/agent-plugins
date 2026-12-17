---
name: number
description: Vet a number before it goes anywhere - a count, a share, a speed, a score. Say what command gave it, what limits it, how many runs, and what it does not measure. Use before a number enters a row, a README, a report or a reply.
---

# number

```
 a number ---> the command that gave it          (a count by eye is not a number)
               what limits it                    the slowest part, the sample, the cap
               the spread over n runs            1 run has no spread: say so
               what else can explain it          a warm cache, a skipped path, an empty input
          ---> higher | lower | no difference that can be measured | not settled
```

1. **Count with a command,** and keep the command with the number. `ls | wc -l`, `jq length`, a script.
2. **Name the limit.** For a speed: what the time is spent on. For a share: the base. For a score: who gave it and on what scale.
3. **Run it again.** 3 runs or more where a run can differ. Report the range, not the best.
4. **Rule out the dull causes.** The check ran on nothing. The run skipped the path. The count took an error for a success. The inputs differ between the 2 sides.
5. **Tie it to the brief.** Say which done check the number serves. A number that serves none goes out.

## Rules

- **A gap inside the spread is "no difference".**
- **Say what the number does not show.**
- **A number in a file that a count can give again is not stored twice.** Store the command.

**Reply:** the number, its range, its limit, in 1 line.
