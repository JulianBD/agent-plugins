---
name: prove
description: Verify reality, citations, constraints, and clean tree before done.
tags: [verification, provenance]
---

# prove

Run `skills/prove/scripts/prove.sh [--target FILE]` before claiming work is done, fixed, live, or verified.

1. Never assert completion from intent or exit-code-0 alone—rely on `views/proof.txt`.
2. In `research` or report tasks, cite evidence as `| path:line` (and quote verbatim text in `"..."`) so `prove.sh` verifies file, line bounds, and quote window mechanically.
3. Keep required items in `.rules.required[]`, removed items in `.rules.deleted[]`, and rejected idioms in `.rules.banned_phrases[]`.
4. In `explore` mode, `prove.sh` cleanly skips without blocking ideation.
