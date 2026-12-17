---
name: ask
description: Put a question to the person as a typed note on the desk, not in the chat - a bool, a choice, a struct or free text, with no default and no pick. Use for a fork that only the person's taste settles, and for an action that cannot be undone. Do not use for a fact that a file or a run can settle.
---

# ask

```
 a fork ---> can a file settle it?  yes -> read the file
             can a run settle it?   yes -> prototype
             else: desk.mjs ask "<run>" <name> --kind bool|choice|struct|free --question "..."
                   [--choices a,b | --fields a,b] [--blocks none|work|done] [--context "..."] [--text-file f]
        ---> Desk.md, "Waiting on you": the person types in 1 cell
        ---> desk.mjs sync: the answer is a rule from then on
```

A row of questions in the chat takes each one out of its context and makes the person answer in turn. One table on the desk shows all of them at once, each beside what it blocks.

1. Name the ask with short words joined by dots: `header.counts`, `desk.name`.
2. Choose the first kind that fits. `bool`: yes or no. `choice`: one of 2 to 5 words. `struct`: one word for each field that `--fields` names, 2 or more. `free`: only when no typed form fits.
3. Write the question in 20 words or fewer. Put what the person needs to know in `--context`, 60 words or fewer.
4. Say what waits. `--blocks work`: the run does not start. `--blocks done`: the run goes on and cannot close. `none`: nothing waits.
5. For words that the person must approve (a message, a commit, a deleted path), put the exact words in a file and pass `--text-file`.
6. Go on with all the work that the ask does not block.

## Rules

- **Taste, not solutions.** You decide how to build. The person says what is good.
- **No default, no pick, no "I suggest".** The tool refuses the field, and the context does not carry it in other words.
- **Batch.** Put all the asks of a step on the desk in one go, then tell the person once.
- **Answers are words.** `yes`, `plaintext`, not `y` or `2`.

**Reply:** "n asks wait in Desk.md", and which of them block.
