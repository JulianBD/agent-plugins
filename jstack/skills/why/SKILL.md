---
name: why
description: Say why a thing is as it is, from the record and not from the code - the commit log, the history file, the rows and rules on the desk, the notes - with what the authors wrote in quotation and your own inferences marked. Use for "why was this done", "does the reason still hold", and before you remove something odd. Read only.
---

# why

```
 "why is X so?" ---> who wrote it, and when    git log -S, git blame, history.md, Desk/run/*/row
                     what they wrote            quoted, with the place
                     what changed after
                ---> stated | inferred | not in the record
```

The code shows what was done. Only the record shows what was meant, and it often does not.

1. Find where the thing came in and each later change: `git log -S '<words>'`, `git log --follow <path>`, a `history.md`, rows of kind `decision` on the desk, the rules.
2. Quote what the authors wrote. Give each quotation its place.
3. Write the answer in 3 parts: what the record states, what you infer, and what the record does not answer.
4. If the question is "does the reason still hold", name the fact that the reason rests on, and check that fact now.

## Rules

- **"Nobody wrote down why" is an answer.** Give it. Do not fill the gap with a likely story.
- **Start an inference with "Inference:".**
- **Read only.**

**Reply:** the 3 parts, 120 words or fewer, each line with a place.
