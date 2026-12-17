---
name: show
description: Write the review page of a run - what changed in 100 words or fewer, what is not settled first, what the checks say, what waits on the person, and the rows to judge - then tell the person in 3 lines. Use when work stops, at a pause, and when the person asks where things stand.
---

# show

```
 desk.mjs show "<run>" --changed "<100 words or fewer>"
   ---> review.md
        ## What changed            your words: what is different for the person
        ## What is not settled     open concerns and debts, first
        ## What the checks say     from proof.md
        ## What waits on you       asks, and boxes that only the person ticks
        ## What you judge          a table: says | verdict | evidence | quote | why
   ---> the chat: 3 lines or fewer
```

The person reads this page in Obsidian and writes `accept` or `deny` in a cell. The table sorts what the tool failed first. The tool is `../jstack/scripts/desk.mjs`.

1. **Run `prove` first.** A strict run with no proof is not shown.
2. **Write "what changed"** for a person who recalls their last message and nothing after it. Say what is different for them, not what you did. "The parser keeps the last row", not "changed the loop bound in 2 files".
3. **Leave out** hashes, counts of tests and names of commands, unless the person needs one to act.
4. **A picture before words** when the change is a shape: a tree, a flow, a before and after, 15 lines or fewer.
5. **Run the command.** Read the page that it wrote as the person will. If "What is not settled" has a surprise, say it in the chat.
6. **Reply.**

## Rules

- **The page is derived.** Do not edit `review.md`. Change the notes and run the command again.
- **Do not copy the page into the chat.**
- **Exact text for an approval.** If the person must approve words, the words are in an ask (`--text-file`), not a summary of them.
- **No closer.** Do not end with an offer of more work.
- **Each line is true alone.** Do not write "done" for a thing that waits on the person.

**Reply:** line 1: what changed. Line 2: what waits on the person, or "nothing waits". Line 3: `Desk/run/<run>/review.md`.
