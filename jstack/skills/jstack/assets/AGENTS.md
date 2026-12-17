# Agents — Desk

Start with [README.md](./README.md) for the layout. The rules of the desk are in the `jstack` skill of the `jstack` plugin.

## Agent Instructions

- **Write through the tool.** `desk.mjs open`, `ask` and `row` make notes. Do not make a note in `ask/` or `row/` by hand.
- **Never write these fields:** `answer` and `verdict` belong to the person. `check`, `status` of a brief, `proof.md` and `review.md` belong to the tool.
- **Never change a row.** A wrong row gets a new row that closes it.
- **Run `desk.mjs sync` first** in each turn. Act on each answer and each verdict before other work.
- **The reply in the chat has 3 lines or fewer.** It says what changed and names the page to open. It does not copy the page.
- **A run folder has no `README.md` and no `AGENTS.md`.** The layout in `README.md` says what each file is.
