# Desk

The surface between you and the agents that work in this workspace. Open [Desk.md](./Desk.md) in Obsidian.

| Path | What it holds |
|---|---|
| `Desk.md` | The one page to open: what waits on your answer, what you judge, what is not settled, the runs, the rules. |
| `Desk.base` | The views that `Desk.md` shows. |
| `inbox/` | A note that you write to start a run from Obsidian. |
| `run/<run>/` | One run. `brief.md` is your words and the agent's reading. `review.md` is what changed. |
| `rule/` | One note for each answer of yours, and for each lesson that you accept. It holds from then on. |

A run has a fixed layout, and the name of a file is its type.

```text
run/<run>/
    brief.md      your words, the reading, the done checks, the limits
    ask/          one note for each question that only you can answer
    row/          one note for each decision, claim, dead end, debt, concern
    proof.md      what the tool found when it ran the checks
    review.md     the page you judge from
    resume.md     where a paused run stopped
    work/         files of the run that have no other home; the tool keeps machine.md and baseline.json here
    sub/<run>/    the run of a delegate, with this same layout
```

The `jstack` plugin made this folder. Its tool, `desk.mjs`, writes `proof.md`, `review.md`, and the fields `check` and `status`.
