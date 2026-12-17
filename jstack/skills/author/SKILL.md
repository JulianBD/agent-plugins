---
name: author
description: Write or change a skill in the layout and the voice of this stack - a picture first, numbered steps, a Rules section, a reply line, an arrow in the signature - in a run of its own, and check that the map still agrees. Use for a new skill, a change to one, and a move that you made by hand a second time.
---

# author

```
 a move made twice ---> skills/<name>/SKILL.md
                          ---                       name = the folder; description = what, when, when not
                          # name
                          ``` picture ```           15 lines or fewer: what goes in, what comes out
                          1. steps                  imperative, 1 instruction in a sentence
                          ## Rules                  what the steps do not hold
                          **Reply:**                the form of the report
                    ---> 1 arrow in references/signature.json: reads, dom, cod, says, answers, by
                    ---> node scripts/map.mjs check   (the map, the type check of the workflows, the files that a text names)
```

Text for an agent has a higher bar than text for a person. A sentence that does not help becomes an instruction that some later agent follows.

1. **Open a run for the skill.** A skill is not changed in the middle of other work.
2. **Name it** with 1 word that the person types. The folder name is the type: no prefix, no suite name in the name.
3. **Write the description** as 3 parts: what it does, when to use it, when not to and what to use then.
4. **Draw the picture first.** If you cannot draw what goes in and what comes out, the skill is not one move.
5. **Write the steps.** Say the thing to do. Give a reason only where the rule is strange with no reason. Give each number a value: "3 lines", "2 to 5".
6. **Rules** hold what is true in each step. **Reply** fixes the report.
7. **Refer, do not repeat.** Another skill is named. A shared file is in the `jstack` skill, by relative path. Nothing names a path above the plugin.
8. **Add the arrow.** Say in `by` what holds an agent to the skill. If the answer is `prose`, ask if the tool can hold a part of it.
9. **Check.** `node ../jstack/scripts/map.mjs check`, `node ../jstack/scripts/names.mjs`, and `node ../jstack/scripts/style-check.mjs <the SKILL.md>`. The plain style is in `../jstack/references/style.md`.
10. **Try it** (the `eval` skill) before the person relies on it.

## Rules

- **When in doubt, delete.** Keep a sentence only if it changes what an agent does.
- **6000 bytes for a `SKILL.md`.** The rest goes to `references/`.
- **One name for one thing,** and the workspace's name.
- **No figure of speech outside the picture.**

**Reply:** the skill, its arrow, what the checks printed.
