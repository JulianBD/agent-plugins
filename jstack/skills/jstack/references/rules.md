# Rules

Each rule has a name, the state of the work in which it applies, and what holds an agent to it. Steer with the name: "apply `real.thing`" is a whole instruction, because the agent read the rule here.

`tool` means that `desk.mjs` refuses or fails. `person` means that an answer or a verdict decides. `layout` means that the folders make the mistake hard to write. `prose` means that nothing fails when an agent skips the rule. A rule that an agent broke 2 times moves up from `prose`: see the `correct` skill.

The column "From" says where the rule comes from: `profile` is the error profile, `trace` is the study of 10 reasoning traces, `pstack` is the pstack plugin, `owner` is a decision of the owner.

## Entry

| Rule | When | The rule | Held by | From |
|---|---|---|---|---|
| `words.exact` | You open a run. | Copy the words of the person into the brief and change nothing. Your reading goes under them. | tool: `open` takes the words | owner |
| `talk.is.no.run` | The person thinks aloud, or asks a question. | Answer in the chat. Open no run and write no file. | prose | profile |
| `file.before.ask` | You want to ask the person a fact. | Look in the workspace first. Ask only what no file can settle. | prose | profile |
| `taste.only` | A fork has no fact that settles it. | Put an ask on the desk. Ask what is good, not what to build. Give no default and no pick. | tool: `ask` refuses a default | owner |
| `cell.takes.words` | The person answers a typed ask in words. | The answer stands. Do what the words say, and ask no second time. | tool: `sync` settles the ask | owner |
| `model.is.ask` | A delegate needs a second model. | Ask on the desk first, or follow a rule that the person gave. | prose | owner |
| `typed.ask` | You write an ask. | Use the first kind that fits: bool, choice, struct, free. | tool: `ask` | owner |
| `done.is.check` | You write "Done means". | Each line is a command, words to find in a file, or a thing that the person must see. A length of time is not a check. | tool: the gate | pstack |
| `statement.fixed` | The ask is a hard problem. | Fix the statement whole: each term, and what does not count as an answer. | tool: the gate needs "Not this" | trace |
| `one.start` | The ask is a hard problem. | Name one concrete thing to start from. A list of things to read is not a start. | prose | trace |
| `test.in.the.brief` | A known case exists. | Put the case in the brief and use it on each proposal. A pass at one case clears nothing else. | prose | trace |
| `side.has.reason` | The brief permits 2 answers. | Write the side that you take first, the reason, and what changes it. | prose | trace |

## Work

| Rule | When | The rule | Held by | From |
|---|---|---|---|---|
| `shape.first` | Before logic. | Name the types and the layout. A folder name is a type, and a path is an address. | prose | pstack, owner |
| `local.names` | You name a thing. | Use the name that the workspace has. Do not bring a new set of names. | prose | profile |
| `smallest.change` | You size a change. | Make the smallest change that the evidence supports. Remove before you add. | prose | pstack |
| `scale.to.stakes` | You choose a mode. | Loose for work that is cheap to undo. Strict for the rest. No ceremony that the stakes do not pay for. | prose | profile |
| `program.is.careful` | The run writes a program. | Use `careful-run`: a different agent attacks the program before the person sees it. | prose | owner |
| `lever` | The work is not a few plain edits. | Write the script that does it or proves it. The script is what a reviewer runs again. | prose | pstack |
| `one.owner` | 2 agents work at one time. | Each file has one writer. Give each agent its own run folder before you think of a lock. | layout: `sub/<run>/` | pstack, owner |
| `unit.then.check` | Work has many steps. | End each unit in a check. Check it before the next unit starts. | prose | pstack |
| `row.per.decision` | You choose, finish a unit, stop an attempt, or assume a step. | Write a row. One row for a decision, not one for each action. | prose | pstack |
| `row.is.kept` | A row is wrong. | Write a new row that closes it. Never change or remove a row. | tool: `row` refuses a second write | pstack |
| `reason.named` | An attempt fails. | Write a dead end with its reason. Use the same words when the same reason returns. | tool: `row` needs a reason | trace |
| `third.time` | One reason stopped 3 attempts. | Stop. State the obstacle in exact terms and what an escape must use. | tool: `row` refuses a fourth until a row states the obstacle | trace, pstack |
| `same.question` | A new form of the problem is as hard as the problem. | It is a dead end. Give it the reason `same.question`. | prose | trace |
| `object.not.tool` | You are stuck. | Change the thing that you build, count or hold fixed. One more tool of the same kind does not end a stall. | prose | trace |
| `need.after.joy` | You write "this works". | Write next what the idea still owes. | prose | trace |
| `debt.has.due` | You assume a step, defer a transfer, work a simpler case first, or accept a thing for now. | Write a debt with a due point. | tool: `prove` fails a debt that is due | trace |
| `more.is.shown` | A result goes past the brief. | Write it as a claim for the person. Do not drop it as a likely error. | prose | trace |
| `undo.or.pause` | An action cannot be undone. | Pause and put it on the desk with its exact text. Proceed on all that can be undone. | prose | pstack, profile |
| `look.before.write` | You write into a folder that you did not make. | List the folder first. A file with a common name can be part of a copy. | prose | owner |

## Proof

| Rule | When | The rule | Held by | From |
|---|---|---|---|---|
| `real.thing` | Before you say done. | Check the real thing: run it, read the value, open the page. A build that passes is not the thing. | prose | pstack, profile |
| `words.on.the.lines` | You quote, or cite a place. | The tool finds the words on the lines before the desk takes the row. | tool: `row`, `prove` | owner |
| `claim.has.place` | You write a claim. | A claim names its place. A statement with no place is a decision. | tool: `row` refuses a claim with no place | owner |
| `stale.is.not.evidence` | A file changed after a check. | The check runs again. An old pass does not count. | tool: `prove` finds each quotation again, and `show` refuses a stale proof | profile |
| `no.pass.by.default` | A check did not run, or did not end. | Its result is "not run". It is not a pass. | tool: `prove` | trace, pstack |
| `last.step` | The proof comes down to a finite computation. | Run it and show the output. | prose | trace |
| `number.has.limit` | You report a number. | Say what limits it, how many runs, and what it does not show. A count comes from a command. | prose | pstack, owner |
| `new.test.or.stop` | You check a candidate again. | Bring a test that did not run before, or stop. | tool: `row` refuses a repeated test | trace |
| `other.agent` | A candidate needs an attack. | A different agent attacks it, with the brief and the files and without your account of the work. | prose | owner, pstack |
| `dead.ends.test` | An attack starts. | Each dead end of the run is a test of the kept candidate. | prose | trace |
| `drop.is.named` | An attack starts. | Write first the result that drops the whole candidate. | prose | trace |
| `status.is.the.tools` | You hand a result on. | A candidate stays a candidate until the tool proves it. Its open concerns travel with it. | tool: `show` lists them first | trace |

## Review

| Rule | When | The rule | Held by | From |
|---|---|---|---|---|
| `desk.not.chat` | You reply. | 3 lines or fewer in the chat: what changed, and the page to open. The page holds the rest. | tool: the Stop hook refuses a longer reply 1 time while a run is open | profile, owner |
| `exact.text` | The person must approve words. | Show the exact words, not a summary of them. | tool: `ask --text-file` | profile |
| `page.is.derived` | You want to change `proof.md` or `review.md`. | Change the notes and run the tool. A state file is not a page for the person. | tool: writes both | owner |
| `no.closer` | You end a reply. | Stop. Offer no menu of next steps. | prose | profile |
| `person.judges` | A row has no verdict. | Only the person writes `verdict` and `answer`. | person | owner |
| `denied.stays.out` | The person denied a statement. | It does not come back in a later row or a later run. | tool: `row` | owner |
| `answer.is.rule` | The person answered an ask, or accepted a lesson. | It holds in later runs. | tool: `sync` writes a Rule | owner |
| `deny.has.note` | The person denied a row. | Read the note beside the verdict. With no note, do not guess the reason. | tool: `sync` prints the note, or says that none is there | owner |
| `sub.rows.stay.down` | A delegate wrote rows. | The parent run judges them. Only the rows of a top run go to the person. | tool: `status`, and the views of the desk | owner |
| `structure.over.prose` | A lesson returned. | Fix it in the layout, then in a check, then in a test. Write prose last. | person: a verdict on each lesson | pstack |
