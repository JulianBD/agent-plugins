---
name: checker
description: Make the check that a kind of work lacks, so that done can be a command - a script that drives the real thing and exits 0 only when it is right, with a map of what it covers. Use when a brief can name no check that a program runs, and when you check one thing by hand a second time.
---

# checker

```
 "how do I know it is right?" ---> no command answers
        |
        v
 the smallest script that drives the real thing:  input -> run -> compare -> exit 0 | 1
 + a map: what it covers | what it does not | how to add a case
 + proof that it can fail: break the thing once, see exit 1
        |
        v
 the brief:  - [ ] run: <the script>
```

Verification comes before the work that it checks, and it is the skill that makes the others safe to leave alone.

1. **Find what exists.** A test command, a linter, a type checker, a style check, a proof checker, a quotation check. Use it before you write one.
2. **Choose the kind** by what the claim is.

   | The claim | The check |
   |---|---|
   | a program does a thing | a script that runs it on a fixed input and compares the output |
   | a text says what a file says | words found on named lines |
   | a text obeys a style | the style check of the workspace |
   | a mathematical statement holds | a proof checker, such as Agda or Lean, as a command that exits 0 |
   | a layout holds | a glob and a count |
   | a page looks right | a `you:` line; no script sees it |

3. **Write the smallest script.** It takes its paths as arguments, reads and does not write, and prints 1 line for each failure with the place.
4. **Show that it can fail.** Break the thing, run the script, see exit 1, put the thing back.
5. **Write the map** at the top of the script: what it covers and what it does not.
6. **Put it where the work lives,** by the layout of the workspace, and name it in the brief.

## Rules

- **A script, not a framework.**
- **A check that matches surface text is a weak check.** Check behavior where you can.
- **Do not weaken a check to make a thing pass.** If the check is wrong for a case, make that a stated option.
- **Say what the checker cannot see.**

**Reply:** the command, what it covers, the run that showed it fail.
