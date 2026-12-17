---
name: prune
description: Cut the text that agents read - list each claim of the skills, rules and AGENTS files, delete what a file or a check says now, turn what a check can hold into a check, and keep the rest only if a blind trial shows that it changes what an agent does. Use when the stack grows, when a skill passes its byte cap, and every few weeks.
---

# prune

```
 skills, rules.md, AGENTS.md, README.md   (bytes before)
        |   each claim, not each file
        v
 says what a file or a check says now   ---> delete
 a check can hold it                    ---> correct, then delete the text
 a judgment call                        ---> keep, if eval shows a difference
        |
        v
 bytes after | what was never opened | what the trial showed
```

Skills are words. Each one costs context in each run that loads it, and an agent follows a sentence that no longer serves.

1. **List the files** in scope with their bytes: `wc -c`.
2. **Sort each claim** into 3 kinds.
   - It says again what the layout, the signature or the tool says.
   - A check can hold it.
   - It is a judgment call.
3. **Delete the first kind.** `map.mjs` prints the list of skills and what each takes and gives, and thus no file stores that list.
4. **Move the second kind** with the `correct` skill, then delete the text.
5. **Try the third kind** with the `eval` skill: the full text against the text with the claim out. Fix the rule for "keep" first.
6. **Read the session files of the trial.** List each file that no agent opened.
7. **Report** the bytes before and after, and what each cut rests on.

## Rules

- **Do not cut a rule about harm on a guess.** Keep it until a check that holds it runs.
- **No second copy.** Text beside the check that replaced it goes.
- **A file that is always loaded holds only what no check can.**
- **Text that missed the bar goes,** also when it reads well.

**Reply:** bytes before and after, each cut with its ground.
