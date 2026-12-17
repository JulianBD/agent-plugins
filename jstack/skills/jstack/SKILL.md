---
name: jstack
description: The owner's working stack and its entry point. A run is a folder of typed notes on a desk that the person reads in Obsidian - a brief with the person's exact words, asks, rows with evidence that the person judges, and a proof page that a tool writes. Use at the start of any task that writes files, when the person says desk, and when you do not know which skill fits. Not for a question or a thought - answer those in the chat.
---

# jstack

```
 the person                        the desk (Obsidian)                 agents
 ----------                        -------------------                 ------
 words, 25 or so  --------------->  brief.md   your words | my reading
 corrects the brief  ------------>  ask/       questions of taste, no default
 answers  ----------------------->  row/       decisions, claims, dead ends, debts
                                    proof.md   <-- desk.mjs prove (no agent writes it)
 accept | deny  <-----------------  review.md  <-- desk.mjs show
        \------- desk.mjs sync ---> rule/      an answer holds from then on
```

The chat carries the person's words in and 3 lines out. The desk carries the rest. `scripts/desk.mjs` writes each derived field, and it refuses what it can check:

- a quotation that is not on its lines
- a brief with no done check
- an ask with a default
- a statement that the person denied

## Each turn

1. **Run `node scripts/desk.mjs sync` first.** Act on each answer and each verdict before other work. If no desk exists, the first `open` makes one.
2. **Choose the weight.** Use the lightest one that fits.

   | The person | You | Files |
   |---|---|---|
   | thinks aloud, or asks a question | answer in the chat; `restate` if the aim is not clear | none |
   | wants a thing made, cheap to undo | `brief` in mode `loose`, then `work` | a brief and rows |
   | wants a thing made that must be right | the workflow `run`. `careful-run` when the thing is a program, or is costly to undo | the whole run |

3. **Follow a workflow, not your own order.** `node scripts/map.mjs skills` prints each skill as an arrow and each workflow as a line. `references/workflows.json` holds them, and `scripts/compose.mjs` checks that the steps fit.
4. **Reply in 3 lines or fewer:** what changed for the person, and the page to open. Do not copy a page into the chat. Offer no list of next steps. While a run is open, a hook refuses a longer reply 1 time.

## A run

```text
Desk/run/<run>/        a name of short words, never a number
    brief.md           Brief: the entry surface
    ask/<name>.md      Ask: kind, question, answer (the person), status
    row/<name>.md      Row: kind, says, why, evidence, quote, check (the tool), verdict (the person)
    proof.md           Proof: the tool's page
    review.md          Review: the review surface
    resume.md          Resume: where a paused run stopped
    work/              files of the run with no other home
    sub/<run>/         the run of a delegate: this same layout
```

The name of a file is its type, and the path of a folder is its address. A run of a delegate nests in `sub/`, and nothing in it names a folder above it. Thus a run moves, copies and nests with no edit inside.

## Which skill

| You have | Use |
|---|---|
| words that can mean 2 things | `restate`, then `brief` |
| a brief that is thin for a hard problem | `sharpen` |
| a thing with no name yet | `terms` |
| a topic with earlier work | `recall` |
| a workspace or a machine that you do not know | `survey` |
| a fork that only taste settles | `ask` |
| "how does it work", "why is it so" | `how`, `why` |
| a change that crosses a boundary | `shape` |
| a fork that a run can settle | `prototype` |
| a whole brief | `work`, with `log` for each row |
| one obstacle for the third time | `stuck` |
| a claim that the work is done | `prove`, then `show` |
| a proved candidate that is costly to undo | `attack`, `blast` |
| a number to report | `number` |
| many parts, or one brief for several agents | `swarm`, `arena`, with `delegate` for each agent |
| a stop before the end, or a run that someone left | `pause`, `pickup` |
| a kind of work with no check | `checker` |
| a session that taught something | `reflect` |
| the same correction again | `profile`, then `correct` |
| too much text for agents | `prune` |
| a skill to write or to try | `author`, `eval` |
| a reply that the person cannot read | `plain` |

Work of a special kind can have its own plugin: to read a long source, to run a research program with a proof checker, to write a book. Such plugins are not part of jstack. When one is installed, ask for it by name, inside a run of this one.

## Files of this skill

- `scripts/desk.mjs`: the tool. `node scripts/desk.mjs help` lists its commands.
- `scripts/map.mjs`: the map of skills, workflows and rules, computed from the files. `check` fails when they do not agree, when a workflow does not fit (`scripts/compose.mjs`), or when a text names a file that is not here.
- `scripts/names.mjs`, `scripts/style-check.mjs`, `scripts/desk.test.sh`: checks of names, of style, and of the tool.
- `references/rules.md`: the named rules, each with what holds an agent to it.
- `references/signature.json`, `references/workflows.json`, `references/responsibilities.json`: the arrows, the workflows, and the 12 needs that the arrows answer.
- `references/style.md`, `references/olog-formalism.md`: the plain style, and the rules for a type and an arrow.
- `assets/`: the files that `desk.mjs init` copies to make a desk.

## Rules

- **The person's fields are the person's.** Never write `answer` or `verdict`.
- **The tool's fields are the tool's.** Never write `check`, the status of a brief, `proof.md` or `review.md`.
- **A status word comes from the tool.** Write "the tool proved", "the tool found the words", "not run". Do not write "done" or "verified" on your own word.
- **Read `references/rules.md` once in a session,** before the first run.
