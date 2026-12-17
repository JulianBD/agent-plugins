---
name: delegate
description: Hand one piece of work to a new agent as a run of its own, nested in yours - a brief that names the goal, the files to read, the files it owns, what is known, the bar and the limits - and take back a proved candidate with its concerns. Use for bulk that fills your context, for a part of a swarm, for an attacker, and for any agent that you start.
---

# delegate

```
 your run                                    the delegate's run: the same layout, the same tool
 Desk/run/<run>/                             Desk/run/<run>/sub/<name>/
     brief.md  ---- desk.mjs open "<run>/sub/<name>" --words "<the task>" ---->  brief.md
                                                                                 row/  proof.md
     row: decision, evidence = sub/<name>/proof.md  <---- candidate + concerns --
```

A sub-run is a run. Nothing in it names a folder above it, and no 2 agents write one file. Thus delegates run at one time with no lock, and you read each one with the tool that reads your own.

1. **Open the sub-run** and fill its brief yourself. The words are your task for the delegate. "Done means" is the bar, whole. "Owns" lists the paths that it can write, and no 2 delegates share one.
2. **Start a new agent** for each task. Give it this kickoff and nothing else:

   > Read the `jstack` skill, then the `work` skill. Your run is `<run>/sub/<name>`. Its brief is the whole task and the whole bar: add no check and no deliverable above it. Read these files first: `<paths>`. This is known: `<facts, each with its place>`. Write rows as you go: each finding and each repair is a row, not a report file. End with `desk.mjs prove "<run>/sub/<name>"`. Make each choice that can be undone and write a row for it. Put a question that only the person can answer on the desk as an ask. Do not ask in a reply. Report in 10 lines or fewer: the tool's last line, the open concerns, what you did not do.

3. **Give paths, not pasted text.** Say what is known, so that the delegate does not find it again.
4. **For an attacker or a judge,** leave out your rows and your view. It gets the brief and the files.
5. **When it reports,** run `desk.mjs prove "<run>/sub/<name>"` yourself. Read its rows of kind `concern` and `debt`.
6. **Write a row in your run** for what you take from it, with its proof page as the evidence: `--evidence "sub/<name>/proof.md"`. Copy each open concern up as a row of yours. For a sub-run that only attacks, 1 row with the count of its findings is enough: the repairs close them.

## Rules

- **You own the delegate's work.** Read the result. Its report is a claim, and the proof page is the evidence.
- **Results are rows.** A harness can refuse a report file that a delegate writes. If you need one file, make it from the rows with a script.
- **A new agent for a new task.** Go on with an old one only for state that is costly to move.
- **A change of model is an ask.** Start a delegate on a second model only when a rule on the desk permits it.
- **A candidate stays a candidate.** Do not write "proved" in your run for what the tool did not prove in yours.
- **Do not spawn for what 3 tool calls do.**

**Reply:** none of its own. The parent run shows the result.
