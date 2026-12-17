---
name: brief
description: Open a run on the desk from the person's words - the words exact, your reading under them, done checks that a program can run, what does not count, and when to stop. Then pass the gate. Use at the start of work that writes files. In mode loose only the words and the reading are needed.
---

# brief

```
 words ---> desk.mjs open ---> brief.md
                               ## Your words     > copied, never changed
                               ## My reading     60 words or fewer
                               ## Done means     - [ ] run: ... | see: ... | you: ...
                               ## Not this       what does not count, what to leave alone
                               ## Stop           when checking is enough; what comes back if not done
                               ## Start from     one concrete thing
                               ## Test case      a known case
                               ## Owns           the paths the run can write
            desk.mjs brief ---> whole, or the list of what it lacks
```

The brief is the entry surface. The person reads your reading beside their own words in Obsidian and corrects it there. The tool is `../jstack/scripts/desk.mjs`.

1. **Open.** `desk.mjs open "<run>" --words "<the words>" --mode loose|strict`. The run name is 2 to 4 short words in lower case. For words from a note in `Desk/inbox/`, use `--words-file`. The first `open` in a workspace makes the desk.
2. **Read before you write.** Look in the workspace for what the words point at, and for how like work was done before (the `survey` skill). Write nothing in the brief that you did not look up.
3. **My reading.** The goal and the problem behind it, 60 words or fewer.
4. **Done means.** One line for each check.
   - `- [ ] run: <command>` passes when the command exits 0. Add ` => <words>` at the end to need words in its output. The gate refuses a check that cannot fail, such as `run: true`.
   - `- [ ] see: <path> has "<words>"` passes when the file holds the words.
   - `- [ ] you: <what to see>` waits for the person, who ticks it.
5. **Not this.** What is not an answer, and what the run does not touch.
6. **Stop.** When checking is enough. What you hand back if the work cannot be done: a report of the attempts is a result.
7. **Start from, Test case, Owns** when they exist. Leave a heading empty when it has no content.
8. **Gate.** `desk.mjs brief "<run>"`. Do not start work while it prints `miss` or `waits`.

## Rules

- **The words are a copy.** Do not correct the person's spelling, and do not shorten.
- **A done check can fail.** "Better", "clean" and "1 hour of work" are not checks.
- **A strict brief has 1 or more checks that a program runs.** A run with only `you:` checks hands all of the proof to the person.
- **Change the brief when the person corrects it,** and write a row of kind `decision` that says what changed. Never open a second brief for one run.

**Reply:** the run name, and `Desk/run/<run>/brief.md`. If an ask blocks the work, say so in the same line.
