# jstack

The owner's working stack. It answers one question: what must stand between a person and an agent so that the person can give 25 words, leave, and trust what comes back?

Start with the skill [`jstack`](./skills/jstack/SKILL.md). To see the whole stack as it is now, run the map. No file stores what it prints.

```sh
node skills/jstack/scripts/map.mjs           # each skill as an arrow, each workflow, each need and what answers it
node skills/jstack/scripts/desk.mjs help     # the tool of the desk
```

## The idea

```text
 the person --25 words-->  brief.md   (entry surface: your words | my reading | done checks)
                               |
                          agents work, and write rows with evidence
                               |
 the person <--3 lines---  review.md  (review surface: what changed | not settled | to judge)
      |                        ^
      +-- accept | deny -------+        a program stands at each arrow that it can check
```

Three things carry the design.

1. **The surfaces are notes, and the chat is not the record.** A run is a folder of typed notes under `Desk/`. The folder of a note is its type and its properties are its fields. Obsidian shows them as tables, and the person answers and judges by typing in a cell.
2. **Constraint and syntax before prose.** `desk.mjs` refuses what it can check. It refuses a brief with no check that can fail, an ask with a default, a quotation that is not on its lines, a statement that the person denied, a second audit pass with no new test, and a fourth attempt after one reason stopped 3.
3. **Skills are arrows, and a workflow is a checked expression.** `references/signature.json` gives each skill typed wires and one English sentence. `references/workflows.json` joins them, and `skills/jstack/scripts/compose.mjs` checks that the steps fit. A delegate works in a nested run with the same layout, and thus parallel work needs no lock.

## Where it comes from

| Source | What it gave |
|---|---|
| The error profile of 2026-12-15: 385 problems in the owner's sessions, in 12 groups | The 12 needs in `references/responsibilities.json`. Each arrow names the needs that it answers, and `map.mjs` fails when a need has only prose. |
| A study of 10 reasoning traces that a lab released with its results on open problems in mathematics | The rules that the profile did not have: a test case in the brief, one thing to start from, the stop rule for an audit, debts with a due point, change the object when stuck, a status that does not rise in a hand-over. |
| `pstack` by poteto | The moves and the size: restate, sharpen, the arena and the swarm, the decision row, the catch-up, correct at the highest level, prune by trial. |
| `workloop` and the Pensieve vault | The surfaces: typed asks with no default, derived pages, one note for each term, a verdict that only the person writes. |

The notes behind these 4 sources are in the owner's own workspace and are not part of this repository. What they led to is in [skills/jstack/references/rules.md](./skills/jstack/references/rules.md), where each rule names its source.

## What differs from pstack

| pstack | jstack |
|---|---|
| A router skill reads the request and picks 1 of 22 playbooks in prose. | 13 workflows are expressions over arrows. A program checks them. |
| 24 principles, one skill file for each. | 42 rules in one table. Each row says what holds an agent to it. |
| The record of a run is the chat, and a log for long runs. | The record is the desk. The chat carries 3 lines. |
| "Never block on the human": proceed and present. | Proceed on what can be undone. A fork of taste goes on the desk as a typed ask, and it blocks only the step that needs it. |
| A catch-up gives a pick for each call. | An ask has no pick. A row has evidence and the tool's check. |
| A finding counts only with a run. | The same, and a later pass needs a new test. |
| No planning skill: the best spec is code. | The brief is not a plan. It fixes the statement and the done checks, and leaves the method open. |

## Limits

- **Most arrows rest on prose.** `map.mjs needs` counts them: the tool holds 11 of 35, the person 2, prose 22. Each need has 1 or more arrows that the tool or the person holds.
- **3 runs used this stack, all on itself or on its own inputs.** 2 new agents attacked it: 1 followed 13 skills cold, and 1 ran 72 tests on the tool. They filed 61 findings, each with a run. A third made the repairs, and `scripts/desk.test.sh` now has 209 cases. No run on work of another kind exists yet, and 22 skills were never followed by an agent.
- **The owner used `Desk.base` in Obsidian:** verdicts and answers typed in its cells came back through `sync`. The table inside a review page, and the grouping by folder, are not confirmed.
- **2 hooks.** One prints 3 lines when the desk holds something new for the agent. One refuses, 1 time, a reply of more than 3 lines while a run is open: the owner asked for it. It was tried on input files and not in a live session. No hook stops a command: the profile records guards that stopped plain work.
- **The scope check is a warning.** `prove` compares the workspace with the list of files that `open` took, and names what was added, deleted or changed outside "Owns". A second session in the same workspace shows up there too. It does not see a file that git ignores.
- **The tool finds the same words, not the same claim.** A denied statement that comes back in new words passes the tool.
