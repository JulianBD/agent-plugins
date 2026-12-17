---
name: pickup
description: Go on with a run that another agent or an earlier session left - read its brief, rows, proof and resume note as the authority, name the point to go on from, and check what you inherit against the brief before you build on it. Use for a paused run, a run found open on the desk, and a hand-over.
---

# pickup

```
 Desk/run/<run>/  brief.md -> rule/ -> row/ in order of time -> proof.md -> resume.md
       |
       v
 done | open | denied | owed      ---> the point to go on from
       |
       v
 desk.mjs prove  ---> what the earlier agent claimed, checked now on the real files
```

1. **Read in this order:** the brief, the rules on the desk, the rows in order of time, the proof page, the resume note. Send a long session file to a subagent and keep its short account.
2. **Sort the rows:** done and proved, open, denied by the person, owed (debts and concerns).
3. **Run `prove`.** The files can differ from what the last proof saw. A row whose quotation is no longer on its lines is stale.
4. **Name the point to go on from** in a row of kind `decision`.
5. **Go on with `work`.** Do not run the earlier agent's finished units again.

## Rules

- **The trail is the authority on what was decided.** Do not derive the decisions again.
- **The trail is not the authority on what is true.** A "proved" in a note is checked by the tool now.
- **A status does not rise in a hand-over.** What came to you as a candidate is a candidate, and its concerns come with it.
- **A denied row stays denied.**

**Reply:** where the earlier agent stopped, what you took over and what you made again (aim for nothing), the point you go on from.
