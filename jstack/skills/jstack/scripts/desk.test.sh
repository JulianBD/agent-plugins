#!/bin/sh
# desk.test.sh — try desk.mjs on a new desk in a temporary folder.
#
# Covers: init, open, the gate before and after the brief is filled, each
# refusal of ask and row, the count of dead ends, sync of an answer and of a
# verdict, a note beside a verdict, a note as Obsidian writes it, a denied statement, prove (pass, a due debt, stale evidence), show,
# lint, the inbox, a nested run, the hook with no desk, and 1 block for each of the 32 lines of the shape of the run "fix tool", map.mjs too.
# Does not cover: how Obsidian shows Desk.base and the pages of a run.
#
# Usage: sh desk.test.sh        Exit 0 only when each case gives the expected words.

HERE=$(cd "$(dirname "$0")" && pwd)
T=$(mktemp -d) && cd "$T" || exit 1
fails=0; n=0
D() { node "$HERE/desk.mjs" "$@" 2>&1; }
want() { # want "<words>" <command...>: the output has the words
  w=$1; shift; n=$((n + 1)); out=$("$@" 2>&1)
  case "$out" in *"$w"*) ;; *) fails=$((fails + 1)); echo "FAIL case $n: wanted \"$w\""; echo "  got: $(echo "$out" | head -3)";; esac
}
R="parser bug"

want "" D status --hook                                   # no desk: the hook prints nothing
[ -z "$(D status --hook)" ] || { fails=$((fails + 1)); echo "FAIL: the hook printed with no desk"; }
want "made   Desk/Desk.base" D init
want "kept   Desk/Desk.md" D init
printf 'line one\nthe words are here\nline three\n' > src.txt
want "made   Desk/run/$R/brief.md" D open "$R" --words "fix the parser, it drops the last row"
want "A brief is never written twice" D open "$R" --words "again"
want "short words in lower case" D open "Bad Name" --words x
want '"Done means" is empty' D brief "$R"
want "is not whole" D brief "$R"
[ -s "Desk/run/$R/work/machine.md" ] || { fails=$((fails + 1)); echo "FAIL: no machine.md"; }

python3 - "$R" <<'EOF'
import sys
p = f'Desk/run/{sys.argv[1]}/brief.md'; s = open(p).read()
for h, t in [("My reading", "The parser loses the last row of a file. You want every row kept."),
             ("Done means", '- [ ] run: grep -c line src.txt => 2\n- [ ] see: src.txt has "the words are here"\n- [ ] you: the table shows 3 rows'),
             ("Not this", "- No change to the format of the file."), ("Stop", "- Stop when the 2 checks pass.")]:
    s = s.replace(f"## {h}\n", f"## {h}\n\n{t}\n", 1)
open(p, 'w').write(s)
EOF
want "is whole (strict; 3 checks)" D brief "$R"

want "blocks: done" D ask "$R" keep.header --kind bool --question "Does the header row count as a row?" --blocks done
want "a choice needs 2 or more" D ask "$R" bad.choice --kind choice --question "Which one?"
want "no default and no pick" D ask "$R" with.default --kind bool --question "Is it so?" --default yes
want "The cap is 20" D ask "$R" long.ask --kind bool --question "one two three four five six seven eight nine ten one two three four five six seven eight nine ten eleven?"
want "An ask is not written twice" D ask "$R" keep.header --kind bool --question "Again?"

want "the words are on the lines" D row "$R" cause.found --kind claim --says "The loop stops one line early." --evidence src.txt:2 --quote "the words are here"
want "the words are not on src.txt:1" D row "$R" bad.quote --kind claim --says "The loop is wrong." --evidence src.txt:1 --quote "the words are here"
want "lines 9-9 are not in src.txt" D row "$R" bad.line --kind claim --says "The loop is wrong." --evidence src.txt:9
want "The cap is 25" D row "$R" too.long --kind decision --says "a b c d e f g h i j k l m n o p q r s t u v w x y z"
want "a claim names its place" D row "$R" fixed.claim --kind claim --says "The bug is fixed."
want "no word of 1 letter" D row "$R" a --kind decision --says "Short."
want "A row is never changed" D row "$R" cause.found --kind claim --says "Other words."
want "names its reason" D row "$R" try.zero --kind "dead end" --says "Attempt 0 lost the row."
D row "$R" try.one --kind "dead end" --says "Attempt 1 lost the row." --reason off.by.one > /dev/null
D row "$R" try.two --kind "dead end" --says "Attempt 2 lost the row." --reason off.by.one > /dev/null
want 'stopped 3 attempts' D row "$R" try.three --kind "dead end" --says "Attempt 3 lost the row." --reason off.by.one
want "has a due point" D row "$R" owe.zero --kind debt --says "The fix assumes a final newline."
D row "$R" owe.newline --kind debt --says "The fix assumes a final newline." --due prove > /dev/null
D row "$R" atk.empty --kind attack --says "An empty file gives no crash." --test empty.file > /dev/null
want "Bring a new test or stop" D row "$R" atk.again --kind attack --says "An empty file gives no crash, again." --test empty.file

want "fail   debt owe.newline" D prove "$R"
D row "$R" owe.paid --kind decision --says "The parser now accepts a file with no final newline." --closes owe.newline > /dev/null
want "waiting: 2 pass, 0 fail, 2 wait on the person" D prove "$R"
grep -q -- '- \[x\] run: grep' "Desk/run/$R/brief.md" || { fails=$((fails + 1)); echo "FAIL: prove did not tick the run check"; }

# the person, in Obsidian: a bare scalar, a verdict, a tick
sed -i.bak 's/^answer:.*/answer: yes/' "Desk/run/$R/ask/keep.header.md"
sed -i.bak 's/^verdict:.*/verdict: deny/' "Desk/run/$R/row/cause.found.md"
sed -i.bak 's/^verdict:.*/verdict: maybe/' "Desk/run/$R/row/owe.paid.md"
sed -i.bak 's/- \[ \] you:/- [x] you:/' "Desk/run/$R/brief.md"
rm -f "Desk/run/$R"/*/*.bak "Desk/run/$R"/*.bak
want "1 answer(s) and 2 verdict(s)" D status
want "answer $R / keep.header: yes" D sync
want "nothing new from the person" D sync
want 'a verdict is accept or deny' D sync
[ -s Desk/rule/keep.header.md ] || { fails=$((fails + 1)); echo "FAIL: the answer made no rule"; }
want "A denied statement does not come back" D row "$R" cause.again --kind claim --says "the loop  stops one line early." --evidence src.txt:2
sed -i.bak 's/^verdict:.*/verdict: accept/' "Desk/run/$R/row/owe.paid.md"; rm -f "Desk/run/$R/row/"*.bak
want "accept $R / owe.paid" D sync
# a note beside a verdict: with the verdict, and later
D row "$R" noted.row --kind decision --says "The header row counts as a row." > /dev/null
D row "$R" bare.deny --kind decision --says "The tool keeps a copy of each input." > /dev/null
sed -i.bak -e 's/^verdict:.*/verdict: deny/' -e 's/^note:.*/note: no evidence for this/' "Desk/run/$R/row/noted.row.md"
sed -i.bak 's/^verdict:.*/verdict: deny/' "Desk/run/$R/row/bare.deny.md"; rm -f "Desk/run/$R/row/"*.bak
want "note: no evidence for this" D sync
sed -i.bak 's/^verdict:.*/verdict: deny/' "Desk/run/$R/row/bare.deny.md"; rm -f "Desk/run/$R/row/"*.bak
sed -i.bak 's/^note:.*/note: undo it/' "Desk/run/$R/row/bare.deny.md"; rm -f "Desk/run/$R/row/"*.bak
want "note   $R / bare.deny (deny): undo it" D sync
want "nothing new from the person" D sync
# a note as Obsidian writes it: no quotation marks, a bare time
printf -- '---\ntype: Row\nrun: "[[Desk/run/%s/brief|%s]]"\nkind: claim\nsays: Obsidian wrote this note.\nwhy:\nevidence:\nquote:\ncheck: none\nverdict: accept\nnote:\nat: 2026-12-17T04:40:38Z\nwritten_by: director\n---\n' "$R" "$R" > "Desk/run/$R/row/from.obsidian.md"
want "accept $R / from.obsidian: Obsidian wrote this note." D sync
want "proved: 3 pass, 0 fail, 0 wait" D prove "$R"

D row "$R" last.row --kind claim --says "Line 3 holds the last row." --evidence src.txt:3 --quote "line three" > /dev/null
printf 'line one\nthe words are here\nchanged\n' > src.txt
want "fail   row last.row" D prove "$R"
want "The cap is 100" D show "$R" --changed "$(yes word | head -101 | tr '\n' ' ')"
want "made   Desk/run/$R/review.md" D show "$R" --changed "The parser keeps the last row."
grep -q "file.path.contains(\"run/$R/row/\")" "Desk/run/$R/review.md" || { fails=$((fails + 1)); echo "FAIL: the review has no table for its rows"; }
a=$(sed '/^at:/d' "Desk/run/$R/review.md"); D show "$R" --changed "The parser keeps the last row." > /dev/null; b=$(sed '/^at:/d' "Desk/run/$R/review.md")
[ "$a" = "$b" ] || { fails=$((fails + 1)); echo "FAIL: show twice gave 2 pages (the fact review.is.derived)"; }

want "1 run(s), 0 error(s)" D lint "$R"
touch "Desk/run/$R/notes-final-v2.md"
want "not a name of the run layout" D lint "$R"
rm "Desk/run/$R/notes-final-v2.md"

printf 'think about the cache\n' > Desk/inbox/cache.md
want "1 note(s) of the person have no run: cache.md" D status --hook
want "made   Desk/run/cache/brief.md" D open cache --words-file Desk/inbox/cache.md --mode loose
case "$(D status --hook)" in *inbox*) fails=$((fails + 1)); echo "FAIL: the inbox note still shows after its run opened";; esac
want "made   Desk/run/$R/sub/repro/brief.md" D open "$R/sub/repro" --words "reproduce the dropped row" --mode loose
python3 - <<'EOF'
p = 'Desk/run/cache/brief.md'; s = open(p).read()
open(p, 'w').write(s.replace("## My reading\n", "## My reading\n\nYou want to think about the cache.\n", 1))
EOF
want "unchecked: 0 pass" D prove cache
want "a loose run with no checks proves nothing" sh -c "node '$HERE/desk.mjs' prove cache > /dev/null; cat Desk/run/cache/proof.md"

# ---- the repairs of the run "fix tool": one block for each line of its shape. New cases go at the end, so that a line keeps its number.
no() { # no "<words>" <command...>: the output does not have the words
  w=$1; shift; n=$((n + 1)); out=$("$@" 2>&1)
  case "$out" in *"$w"*) fails=$((fails + 1)); echo "FAIL case $n: did not want \"$w\""; echo "  got: $(echo "$out" | head -3)";; esac
}
fill() { python3 - "$1" "$2" <<'EOF'
import sys
p = f'Desk/run/{sys.argv[1]}/brief.md'; s = open(p).read()
for h, t in [("My reading", "You want the thing made."), ("Done means", sys.argv[2]), ("Not this", "- No other change."), ("Stop", "- Stop when the checks pass.")]:
    s = s.replace(f"## {h}\n", f"## {h}\n\n{t}\n", 1)
open(p, 'w').write(s)
EOF
}
mk() { D open "$1" --words "make the thing" > /dev/null; fill "$1" "$2"; }   # mk <run> "<done means>": a strict run with a whole brief
cell() { sed -i.bak "s/^$2:.*/$2: $3/" "$1"; rm -f "$1.bak"; }                # cell <note> <property> <value>: the person types in a cell

# 1 arguments: a value that starts with 2 dashes, --flag=value, a flag with no value, a flag that the command does not have
want "made   Desk/run/$R/row/dash.says.md" D row "$R" dash.says --kind decision --says "--force is the flag that the parser needs"
want "the words are on the lines" D row "$R" eq.quote --kind claim --says "Line 2 has the words." --evidence=src.txt:2 --quote="the words are here"
want "refused: --test takes a value" D row "$R" atk.bare --kind attack --says "No name for the test." --test
want "refused: row has no flag --evidnce. It has: --kind" D row "$R" typo.flag --kind decision --says "A flag with a wrong letter." --evidnce src.txt:9
want "refused: status has no flag --says" D status --says x

# 2 a value for one line holds no new line; the words of the person can hold many
want "refused: --says is one line" D row "$R" nl.says --kind concern --says "$(printf 'A doubt.\n\n## What the checks say')"
want "refused: --changed is one line" D show "$R" --changed "$(printf 'One.\n\n## Two')"
want "made   Desk/run/many lines/brief.md" D open "many lines" --words "$(printf 'line 1\nline 2')" --mode loose

# 3 a file that a flag names must be a file, and no command ends in a stack trace
want "refused: --words-file names no file: nope.txt" D open "no file" --words-file nope.txt
want "refused: --text-file names a folder: Desk" D ask "$R" dir.text --kind bool --question "Is it so?" --text-file Desk
want "refused: --timeout is a number of seconds" D prove "$R" --timeout abc
mk "see folder" '- [ ] see: Desk has "x"'
want "fail   see: Desk has" D prove "see folder"
mkdir "Desk/run/$R/row/odd.md"
want "error: EISDIR" D lint "$R"
no "    at " D lint "$R"
rmdir "Desk/run/$R/row/odd.md"

# 4 names: --closes, --test and --reason take a name, --closes names a row of the same run, and a run name has no word of 1 letter or of digits only
D row cache owe.port --kind debt --says "The port to the new parser is put off." --due prove > /dev/null
want "refused: a name is short words" D row "$R" close.far --kind decision --says "One row closes a debt of another run." --closes "../../cache/row/owe.port"
want 'refused: no row "owe.port" to close' D row "$R" close.other --kind decision --says "One row closes a debt of another run." --closes owe.port
want "refused: a name is short words" D row "$R" atk.caps --kind attack --says "An empty file gives no crash, a third time." --test Empty.File
want "refused: a name is short words" D row "$R" atk.space --kind attack --says "An empty file gives no crash, a fourth time." --test "empty.file "
want "refused: a run name is short words" D open 42 --words "a task"
want "refused: a run name is short words" D open x --words "a task"
want "refused: a run name is short words" D open "run 2" --words "a task"

# 5 --due is prove or a date that exists, and the day is the day of the person
day() { TZ=$1 node -e 'const d = new Date(Date.now() + 864e5 * process.argv[1]), p = (n) => String(n).padStart(2, "0"); console.log(d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()))' "$2"; }
want "refused: --due is prove or a date" D row "$R" owe.never --kind debt --says "The fix assumes input in UTF-8." --due never
want "refused: --due is prove or a date" D row "$R" owe.short --kind debt --says "The fix assumes input in UTF-8." --due 2026-1-5
want "refused: --due is prove or a date" D row "$R" owe.feb --kind debt --says "The fix assumes input in UTF-8." --due 2026-02-30
mk "west zone" '- [ ] see: src.txt has "line one"'; mk "east zone" '- [ ] see: src.txt has "line one"'
D row "west zone" owe.tomorrow --kind debt --says "The fix assumes no tabs." --due "$(day Etc/GMT+12 1)" > /dev/null
want "proved: 1 pass" env TZ=Etc/GMT+12 node "$HERE/desk.mjs" prove "west zone"
D row "east zone" owe.today --kind debt --says "The fix assumes no tabs." --due "$(day Pacific/Kiritimati 0)" > /dev/null
want "fail   debt owe.today" env TZ=Pacific/Kiritimati node "$HERE/desk.mjs" prove "east zone"

# 6 a struct ask names its fields with --fields
want "refused: a struct needs 2 or more --fields" D ask "$R" two.fields --kind struct --question "Which name and which color are good?"
want "refused: only a choice has --choices" D ask "$R" two.fields --kind struct --question "Which name and which color are good?" --choices name,color
want "made   Desk/run/$R/ask/two.fields.md" D ask "$R" two.fields --kind struct --question "Which name and which color are good?" --fields name,color
want "in this order: name, color." cat "Desk/run/$R/ask/two.fields.md"

# 7 no default by other words: in the question, in the context, in a property
want "refused: an ask gives no default" D ask "$R" def.one --kind bool --question "Keep the header? Default: yes."
want "refused: an ask gives no default" D ask "$R" def.two --kind bool --question "Keep the header?" --context "I suggest yes. My pick is yes."
D ask "$R" def.three --kind bool --question "Does the footer row count as a row?" > /dev/null
{ printf -- '---\nrecommend: yes\n'; sed 1d "Desk/run/$R/ask/def.three.md"; } > ask.tmp && mv ask.tmp "Desk/run/$R/ask/def.three.md"
want "an ask has no default: the property recommend" D lint "$R"
sed -i.bak '/^recommend:/d' "Desk/run/$R/ask/def.three.md"; rm -f "Desk/run/$R/ask/"*.bak

# 8 a note does not name its run: no run property, a row name in closed_by, a path from the desk in the from of a rule; a run moves with no edit inside
mk "move me" '- [ ] see: src.txt has "line one"'
D row "move me" owe.newline --kind debt --says "The agent put off the case of no final new line." --due prove > /dev/null
D row "move me" keep.rows --kind decision --says "The mover keeps each row." --closes owe.newline > /dev/null
D ask "move me" keep.title --kind bool --question "Does the title row count as a row?" > /dev/null
D prove "move me" > /dev/null; D show "move me" --changed "The thing is made." > /dev/null
no "run:" grep -rn "^run:" "Desk/run/move me"
want 'closed_by: "keep.rows"' cat "Desk/run/move me/row/owe.newline.md"
mkdir -p Desk/run/cache/sub; mv "Desk/run/move me" "Desk/run/cache/sub/move me"
want "proved: 1 pass" D prove "cache/sub/move me"
D show "cache/sub/move me" --changed "The thing is made." > /dev/null
want "1 run(s), 0 error(s)" D lint "cache/sub/move me"
no "run/move me" grep -rn "run/move me" "Desk/run/cache/sub/move me"
cell "Desk/run/cache/sub/move me/ask/keep.title.md" answer yes; D sync > /dev/null
want 'from: "run/cache/sub/move me/ask/keep.title.md"' cat Desk/rule/keep.title.md
no "'run'" cat Desk/Desk.base

# 9 the parser reads what a person writes: a list with no indent, a block scalar
D ask "$R" which.name --kind choice --question "Which name is good?" --choices desk,table > /dev/null
printf -- '---\ntype: Ask\nkind: choice\nquestion: Which name is good?\nchoices:\n- desk\n- table\nblocks: none\nanswer: desk\nstatus: open\nasked_at: 2026-12-17T05:00:00Z\nwritten_by: agent\n---\n' > "Desk/run/$R/ask/which.name.md"
want "answer $R / which.name: desk" D sync
printf -- '---\ntype: Row\nkind: decision\nsays: The parser keeps each row of a short file.\ncheck: none\nverdict: deny\nnote: >-\n  the last row is still lost\n  in a file with no final new line\nat: 2026-12-17T04:40:38Z\nwritten_by: director\n---\n' > "Desk/run/$R/row/block.note.md"
want "note: the last row is still lost in a file with no final new line" D sync
want "nothing new from the person" D sync

# 10 a write of a new note fails if the file exists: 2 writers at one time make 1 note
for i in aa bb cc dd; do (D row "$R" "race.$i" --kind decision --says "The first writer of row $i." & D row "$R" "race.$i" --kind decision --says "The second writer of row $i." & wait); done > race.out 2>&1
want "4" grep -c "^made" race.out
for i in aa bb cc; do (D open "race $i" --words "first" & D open "race $i" --words "second" & wait); done > race.out 2>&1
want "3" grep -c "^made   Desk/run/race" race.out

# 11 words from an inbox note leave out its properties
printf -- '---\ntags:\n  - idea\ncreated: 2026-12-17\n---\nthink about the index\n' > Desk/inbox/index.md
D open index --words-file Desk/inbox/index.md --mode loose > /dev/null
no "> tags:" cat Desk/run/index/brief.md
want "> think about the index" cat Desk/run/index/brief.md

# 12 open makes the desk if none is at or above the folder; each other command says that no desk is there; a sub-run needs a parent
N=$(mktemp -d); mkdir "$N/below"; cd "$N"
want "refused: no desk at or above" D sync
want "exit 1" sh -c "node '$HERE/desk.mjs' lint > /dev/null 2>&1; echo exit \$?"
no "desk" D status --hook
want "made   Desk/Desk.base" D open "top run" --words "a task" --mode loose
cd below; want "made   Desk/run/top run/row/some.row.md" D row "top run" some.row --kind decision --says "A row from a folder below."
cd "$T"; rm -rf "$N"
want 'refused: no run "ghost" to hold the sub-run' D open "ghost/sub/child" --words "a task with no parent" --mode loose

# 13 evidence is a place inside the workspace: not a place outside, a command, a web address or a folder; a quotation has 3 letters or more
want "refused: a place outside the workspace needs --quote" D row "$R" out.abs --kind claim --says "The bug is fixed." --evidence /etc/hosts:1
want "refused: evidence is a place (path, path:line or path:first-last)" D row "$R" cmd.one --kind claim --says "The server is fixed and answers." --evidence "curl -s localhost:8080"
want "refused: evidence is a place (path, path:line or path:first-last)" D row "$R" cmd.two --kind claim --says "The tests are fixed and pass." --evidence "I ran sh test.sh and saw 0 failed"
want "a web address is not one" D row "$R" web.one --kind claim --says "The page says so." --evidence "https://example.com/page:3"
want "is a folder" D row "$R" dir.one --kind claim --says "The folder is there." --evidence Desk:1
want "refused: a quotation has 3 or more letters or digits" D row "$R" blank.quote --kind claim --says "The words are on line 1." --evidence src.txt:1 --quote " "
want "the place exists" D row "$R" whole.file --kind decision --says "The source file is the input." --evidence src.txt
want "the words are on the lines" D row cache from.sub --kind decision --says "The sub-run proved its 1 check." --evidence "sub/move me/proof.md" --quote 'result: "proved"'
no "or a command" D row "$R" no.place --kind claim --says "The bug is fixed."

# 14 a file of 3 lines has 3 lines, and an empty file has 0
want "lines 4-4 are not in src.txt (3 lines)" D row "$R" line.four --kind claim --says "Line 4 holds the cause." --evidence src.txt:4
: > empty.txt; printf 'line one\nline two' > nofinal.txt
want "lines 1-1 are not in empty.txt (0 lines)" D row "$R" empty.one --kind claim --says "Line 1 of the empty file holds the cause." --evidence empty.txt:1
want "the words are on the lines" D row "$R" nofinal.two --kind claim --says "Line 2 of the short file holds the cause." --evidence nofinal.txt:2 --quote "line two"

# 15 a fourth dead end with one reason is refused until a decision with the same reason stands after the third
want 'refused: the reason "off.by.one" stopped 3 attempts' D row "$R" try.four --kind "dead end" --says "Attempt 4 lost the row." --reason off.by.one
D row "$R" obstacle.named --kind decision --says "The obstacle: the loop bound comes from the header, not from the file." --reason off.by.one > /dev/null
want "made   Desk/run/$R/row/try.four.md" D row "$R" try.four --kind "dead end" --says "Attempt 4 lost the row." --reason off.by.one

# 16 a debt and a concern with no status count as open, and lint names the note
mk "hand debt" '- [ ] see: src.txt has "line one"'; mkdir -p "Desk/run/hand debt/row"
printf -- '---\ntype: Row\nkind: debt\nsays: The fix assumes a final new line.\ndue: prove\nat: 2026-12-17T04:40:38Z\nwritten_by: director\n---\n' > "Desk/run/hand debt/row/hand.debt.md"
want "fail   debt hand.debt" D prove "hand debt"
want "hand.debt.md: a debt has a status, and this one has none" D lint "hand debt"

# 17 rows: the rows of a run in order of their time, 1 line for each
want "2026-12-17T04:40:38Z  debt" D rows "hand debt"
want "block.note" sh -c "node '$HERE/desk.mjs' rows '$R' | head -1"
want "dead end  try.four  none  -  Attempt 4 lost the row." D rows "$R"

# 18 sync keeps what it took, prints a change of the person, and writes the rule of a changed answer again
mk "changed mind" '- [ ] see: src.txt has "line one"'
D row "changed mind" keep.rows --kind decision --says "The thing keeps each row of its input." > /dev/null
D ask "changed mind" keep.footer --kind bool --question "Does the footer line count as a row?" > /dev/null
cell "Desk/run/changed mind/row/keep.rows.md" verdict accept; cell "Desk/run/changed mind/ask/keep.footer.md" answer yes; D sync > /dev/null
cell "Desk/run/changed mind/row/keep.rows.md" verdict deny; cell "Desk/run/changed mind/ask/keep.footer.md" answer no
want "1 answer(s) and 1 verdict(s)" D status --hook
D sync > sync.out 2>&1
want "deny (was accept) changed mind / keep.rows" cat sync.out
want "answer changed mind / keep.footer: no (was yes)" cat sync.out
want "Does the footer line count as a row? no" cat Desk/rule/keep.footer.md
want "nothing new from the person" D sync

# 19 a deny of a row that closed another row opens that row again, and sync says so
mk "denied closer" '- [ ] see: src.txt has "line one"'
D row "denied closer" owe.newline --kind debt --says "The thing assumes a final new line." --due prove > /dev/null
D row "denied closer" owe.paid --kind decision --says "The thing now takes a file with no final new line." --closes owe.newline > /dev/null
want "proved: 1 pass" D prove "denied closer"
cell "Desk/run/denied closer/row/owe.paid.md" verdict deny
want "opened denied closer / owe.newline" D sync
want "fail   debt owe.newline" D prove "denied closer"

# 20 an accepted lesson makes a rule, with the row as its from
D row "denied closer" read.first --kind lesson --says "A later run reads the notes before it writes." > /dev/null
cell "Desk/run/denied closer/row/read.first.md" verdict accept
want "rule   read.first" D sync
want 'from: "run/denied closer/row/read.first.md"' cat Desk/rule/read.first.md

# 21 a second ask with the name of a rule gets a rule named by its run and its name, and sync prints the name
D ask "denied closer" keep.footer --kind bool --question "Does the footer stay in the output?" > /dev/null
cell "Desk/run/denied closer/ask/keep.footer.md" answer yes
want "rule   denied.closer.keep.footer" D sync
want "Does the footer line count as a row? no" cat Desk/rule/keep.footer.md
want "Does the footer stay in the output? yes" cat Desk/rule/denied.closer.keep.footer.md

# 22 a run is done when it is proved, no ask is open and each statement has a verdict; dropped stays; the hook prints only what is new
mk "done run" '- [ ] see: src.txt has "line one"'
D row "done run" made.thing --kind decision --says "The thing is made in one file." > /dev/null
D prove "done run" > /dev/null
no "done   done run" D sync
no "open run(s)" D status --hook
cell "Desk/run/done run/row/made.thing.md" verdict accept
want "1 verdict(s)" D status --hook
want "done   done run" D sync
want 'status: "done"' cat "Desk/run/done run/brief.md"
cell "Desk/run/done run/brief.md" status dropped
D prove "done run" > /dev/null; D sync > /dev/null
want "status: dropped" cat "Desk/run/done run/brief.md"

# 23 prove reads the brief again at the moment of the write: a tick and a correction of the person while a check runs stay
mk "slow check" '- [ ] run: sleep 2
- [ ] you: the table shows 3 rows'
(sleep 1; sed -i.bak -e 's/- \[ \] you: the table/- [x] you: the table/' -e 's/You want the thing made./You want the thing made, and soon./' "Desk/run/slow check/brief.md") &
D prove "slow check" > /dev/null; wait
want "- [x] you: the table shows 3 rows" cat "Desk/run/slow check/brief.md"
want "and soon." cat "Desk/run/slow check/brief.md"
want "- [x] run: sleep 2" cat "Desk/run/slow check/brief.md"
rm -f "Desk/run/slow check/"*.bak

# 24 "Done means" holds checks and nothing else: each list sign counts, a line that is no check is a miss, and so are 2 headings of one name
mk "list signs" '- [ ] see: src.txt has "line one"
* [ ] run: false
+ [ ] run: false
1. [ ] run: false'
want "open: 1 pass, 3 fail" D prove "list signs"
mk "bare line" '- [ ] see: src.txt has "line one"
run: false
The work is good.'
want 'miss   "Done means" holds checks and nothing else: "run: false"' D brief "bare line"
want 'miss   "Done means" holds checks and nothing else: "The work is good."' D brief "bare line"
mk "two headings" '- [ ] run: false'
printf '\n## Done means\n\n- [ ] run: echo ok\n' >> "Desk/run/two headings/brief.md"
want 'miss   2 headings "Done means"' D brief "two headings"

# 25 a check that cannot fail is a miss
mk "cannot fail" '- [ ] run: true
- [ ] run: :
- [ ] run: exit 0
- [ ] see: Desk/run/cannot fail/brief.md has "You want the thing made."'
want 'miss   a check that cannot fail: "run: true"' D brief "cannot fail"
want 'miss   a check that cannot fail: "run: :"' D brief "cannot fail"
want 'miss   a check that cannot fail: "run: exit 0"' D brief "cannot fail"
want 'miss   a check that cannot fail: "see: Desk/run/cannot fail/brief.md' D brief "cannot fail"

# 26 the words after a command: the tool cuts at the last arrow only when the part after it is whole
mk "arrow cut" '- [ ] run: node -e "console.log([1,2].map(x => x * 2).join())"
- [ ] run: node -e "console.log([1,2].map(x => x * 2).join())" => 2,4
- [ ] run: echo "12 failed" => 0 failed'
want "pass   run: node -e \"console.log([1,2].map(x => x * 2).join())\"" D prove "arrow cut"
want "pass   run: node -e \"console.log([1,2].map(x => x * 2).join())\" => 2,4" D prove "arrow cut"
want "open: 2 pass, 1 fail" D prove "arrow cut"

# 27 a check that did not end is not run: a timeout, an output over the buffer of 64 MB; not run keeps the run from proved
mk "no end" '- [ ] run: sleep 3'
want "not run run: sleep 3" D prove "no end" --timeout 1
want "open: 0 pass, 0 fail, 1 not run" D prove "no end" --timeout 1
want "exit 1" sh -c "node '$HERE/desk.mjs' prove 'no end' --timeout 1 > /dev/null 2>&1; echo exit \$?"
mk "big output" '- [ ] run: head -c 1500000 /dev/zero | base64
- [ ] run: head -c 70000000 /dev/zero | tr "\\0" x'
want "pass   run: head -c 1500000" D prove "big output"
want "not run run: head -c 70000000" D prove "big output"

# 28 the proof page holds names, not words of an agent; a cell escapes a backslash, then a pipe
mk "proof words" '- [ ] see: src.txt has "line one"'
D row "proof words" fix.doubt --kind concern --says "The agent thinks that the fix is fragile." > /dev/null
D row "proof words" owe.later --kind debt --says "The agent put off the case of no final new line." --due prove > /dev/null
D ask "proof words" keep.header --kind bool --question "Does the header row count as a row?" --blocks done > /dev/null
want "fail   debt owe.later   due and open: The agent put off" D prove "proof words"
no "agent" cat "Desk/run/proof words/proof.md"
no "header row" cat "Desk/run/proof words/proof.md"
want "| open | concern fix.doubt |" cat "Desk/run/proof words/proof.md"
mk "pipe cell" '- [ ] run: grep -c "one\|two" src.txt'
D prove "pipe cell" > /dev/null
want 'grep -c "one\\\|two" src.txt' cat "Desk/run/pipe cell/proof.md"

# 29 show reads the proof as stale when a row is later than the proof, or the brief changed after it; a strict run with a stale proof is refused
mk "stale proof" '- [ ] see: src.txt has "line one"'
D prove "stale proof" > /dev/null
want "made   Desk/run/stale proof/review.md" D show "stale proof" --changed "The thing is made."
sleep 1; D row "stale proof" owe.newline --kind debt --says "The thing assumes a final new line." --due prove > /dev/null
want "refused: the proof is stale: the row owe.newline is later than the proof" D show "stale proof" --changed "The thing is made."
D prove "stale proof" > /dev/null
want "made   Desk/run/stale proof/review.md" D show "stale proof" --changed "The thing is not made."
sed -i.bak 's/You want the thing made\./You want the thing made today./' "Desk/run/stale proof/brief.md"; rm -f "Desk/run/stale proof/"*.bak
want "refused: the proof is stale: the brief changed after the proof" D show "stale proof" --changed "The thing is made."
D open "loose stale" --words "try a thing" --mode loose > /dev/null
sed -i.bak 's/^## My reading$/&\
\
You want to try a thing./' "Desk/run/loose stale/brief.md"; rm -f "Desk/run/loose stale/"*.bak
D prove "loose stale" > /dev/null; sleep 1; D row "loose stale" tried.one --kind decision --says "The thing was tried one time." > /dev/null
D show "loose stale" --changed "A thing was tried." > /dev/null
want "The proof is stale: the row tried.one is later than the proof" cat "Desk/run/loose stale/review.md"

# 30 the scope comes from a baseline that open writes: added, deleted, changed in content; dot files, links, notes of the desk; 3 forms of a line in "Owns"
owns() { python3 - "$1" "$2" <<'EOF2'
import sys
p = f'Desk/run/{sys.argv[1]}/brief.md'; s = open(p).read()
open(p, 'w').write(s.replace("## Owns\n", "## Owns\n\n" + sys.argv[2] + "\n", 1))
EOF2
}
mkdir -p src lib .config; echo old > old.txt; echo keep > lib/keep.txt; echo set > .config/set.txt; echo three > three.txt
mk "scope run" '- [ ] see: src.txt has "line one"'
owns "scope run" "- ./src
- $PWD/lib/keep.txt
- lib/note.txt: the note of the run"
[ -s "Desk/run/scope run/work/baseline.json" ] || { fails=$((fails + 1)); echo "FAIL: open wrote no baseline"; }
echo in > src/in.txt; echo more >> lib/keep.txt; echo note > lib/note.txt
no "warn   scope" D prove "scope run"
rm old.txt; echo changed >> .config/set.txt; echo new > lib/new.txt; echo more >> three.txt
s=$(D prove "scope run")
want '4 path(s) outside "Owns" changed since the run opened' echo "$s"
want ".config/set.txt (changed), lib/new.txt (added), old.txt (deleted), three.txt (changed)" echo "$s"
echo three > three.txt
no "three.txt" D prove "scope run"
echo "- stray" >> Desk/run/cache/brief.md; echo forged > Desk/rule/forged.md
want "warn   desk   2 note(s) of the desk outside the run changed" D prove "scope run"
ln -s /nonexistent/target dead.link
want "dead.link (added)" D prove "scope run"
for i in 01 02 03 04 05 06 07 08 09 10 11 12; do echo x > "many$i.txt"; done
want "many07.txt (added), and 6 more" D prove "scope run"
rm "Desk/run/scope run/work/baseline.json"
want "warn   scope   no baseline: the scope is not checked" D prove "scope run"
rm -f many*.txt dead.link Desk/rule/forged.md
N=$(mktemp -d); cd "$N"; git init -q . 2> /dev/null; echo "ignored/" > .gitignore; mkdir ignored
mk "git scope" '- [ ] see: .gitignore has "ignored"'; owns "git scope" "- src"
echo x > ignored/skip.txt; echo x > seen.txt
want '1 path(s) outside "Owns" changed since the run opened: seen.txt (added).' D prove "git scope"
cd "$T"; rm -rf "$N"

# 13 again, as the director corrected it: a place outside the workspace is taken only with a quotation, and the tool finds the words there
N=$(mktemp -d); printf 'line one\nthe outside words are here\n' > "$N/out.txt"
want "the words are on the lines" D row "$R" out.quoted --kind claim --says "The profile names the fault." --evidence "$N/out.txt:2" --quote "the outside words are here"
want "the words are on the lines" D row "$R" out.dots --kind claim --says "The profile names the fault again." --evidence "../$(basename "$N")/out.txt:2" --quote "outside words"
want "refused: the words are not on" D row "$R" out.wrong --kind claim --says "The profile names a second fault." --evidence "$N/out.txt:1" --quote "the outside words are here"
want "refused: a place outside the workspace needs --quote" D row "$R" out.bare --kind claim --says "The profile names a third fault." --evidence "../$(basename "$N")/out.txt:2"
rm -rf "$N"

# 31 the machine page: grep is GNU only if its version line has GNU and not BSD, and zsh gets 1 line
mkdir fakebin; printf '#!/bin/sh\necho "grep (BSD grep, GNU compatible) 2.6.0-FreeBSD"\n' > fakebin/grep; chmod +x fakebin/grep
env PATH="$T/fakebin:$PATH" SHELL=/bin/zsh node "$HERE/desk.mjs" open "bsd grep" --words "a task" --mode loose > /dev/null
want "| grep | BSD |" cat "Desk/run/bsd grep/work/machine.md"
want "a command in a variable does not split: use a function" cat "Desk/run/bsd grep/work/machine.md"
printf '#!/bin/sh\necho "grep (GNU grep) 3.11"\n' > fakebin/grep
env PATH="$T/fakebin:$PATH" SHELL=/bin/bash node "$HERE/desk.mjs" open "gnu grep" --words "a task" --mode loose > /dev/null
want "| grep | GNU |" cat "Desk/run/gnu grep/work/machine.md"
no "does not split" cat "Desk/run/gnu grep/work/machine.md"
rm -rf fakebin

# 32 map.mjs on a copy of the plugin: check runs each check, an argument that is no view exits 1, a picture is first, a name in quotation marks, the answers of a form
P="$T/plug"; M() { node "$P/skills/jstack/scripts/map.mjs" "$@" 2>&1; echo "exit $?"; }
fresh() { rm -rf "$P"; cp -R "$HERE/../../.." "$P"; }
fresh; want ", 0 errors" M check
want "exit 1" M bogus
want 'no view "bogus"' M bogus
printf '| `empty.rule` | when | the rule |  | trace |\n' >> "$P/skills/jstack/references/rules.md"
want 'error  rule `empty.rule`: nothing in "held by"' M check
want "exit 1" M check
fresh; mkdir "$P/skills/extra"; printf -- '---\nname: "extra"\ndescription: x\n---\n\n# extra\n\n1. A step.\n\n```\nan example at the end\n```\n' > "$P/skills/extra/SKILL.md"
want "skills/extra: no picture" M check
no "skills/extra: the name in the frontmatter" M check
fresh; node -e 'const fs = require("fs"), f = process.argv[1], s = JSON.parse(fs.readFileSync(f, "utf8")); s.forms[Object.keys(s.forms)[0]].answers = ["no.such.need"]; fs.writeFileSync(f, JSON.stringify(s))' "$P/skills/jstack/references/signature.json"
want 'no responsibility "no.such.need"' M check

# 2 faults that the repairs made and the scripts of the attacker showed: line 0 passed as a whole file, and a row with no time made a proof stale
want "refused: lines 0-0 are not in src.txt" D row "$R" line.zero --kind claim --says "Line 0 holds the cause." --evidence src.txt:0
mk "empty row" '- [ ] see: src.txt has "line one"'; mkdir -p "Desk/run/empty row/row"; : > "Desk/run/empty row/row/empty.row.md"
D prove "empty row" > /dev/null
want "made   Desk/run/empty row/review.md" D show "empty row" --changed "The thing is made."

# after the first use by the person: an answer in words, the count for the person, the properties of a brief, a claim and its place, a lesson that is denied, the cap on a reply
mk "words run" '- [ ] see: src.txt has "line one"'
D ask "words run" keep.it --kind bool --question "Does the old tool stay?" > /dev/null
D ask "words run" read.it --kind bool --question "Do the groups stand?" > /dev/null
D ask "words run" which.way --kind choice --choices left,right --question "Which way is good?" > /dev/null
cell "Desk/run/words run/ask/keep.it.md" answer "no, replaced"
cell "Desk/run/words run/ask/read.it.md" answer "read the files first"
cell "Desk/run/words run/ask/which.way.md" answer "neither, go back"
out=$(D sync)
want "answer words run / keep.it: no" echo "$out"
want "and these words: replaced" echo "$out"
want "words  words run / read.it: read the files first" echo "$out"
want "words  words run / which.way: neither, go back" echo "$out"
want "nothing new from the person" D sync
case "$(D sync)" in *bad*) fails=$((fails + 1)); echo "FAIL: an answer in words is still bad";; esac
grep -q '^status: "settled"' "Desk/run/words run/ask/read.it.md" || { fails=$((fails + 1)); echo "FAIL: an answer in words left the ask open"; }

before=$(D status | grep '^person'); D open "words run/sub/helper" --words "help" --mode loose > /dev/null
D row "words run/sub/helper" helper.chose --kind decision --says "The helper chose the short way." > /dev/null
[ "$before" = "$(D status | grep '^person')" ] || { fails=$((fails + 1)); echo "FAIL: a row of a sub-run counts for the person"; }
case "$(D status | grep '^desk')" in *"sub/helper"*) fails=$((fails + 1)); echo "FAIL: status lists a sub-run as a run of the person";; esac

mk "bare brief" '- [ ] see: src.txt has "line one"'; sed -i.bak '/^mode:/d' "Desk/run/bare brief/brief.md"; rm -f "Desk/run/bare brief/brief.md.bak"
want "no mode" D lint "bare brief"

want "refused: a claim names its place" D row "$R" bare.claim --kind claim --says "The header row is kept."

mk "lesson run" '- [ ] see: src.txt has "line one"'
D row "lesson run" look.twice --kind lesson --says "A later run looks at the folder 2 times." > /dev/null
cell "Desk/run/lesson run/row/look.twice.md" verdict accept; D sync > /dev/null
[ -s Desk/rule/look.twice.md ] || { fails=$((fails + 1)); echo "FAIL: an accepted lesson made no rule"; }
cell "Desk/run/lesson run/row/look.twice.md" verdict deny
want "the rule look.twice goes" D sync
[ -e Desk/rule/look.twice.md ] && { fails=$((fails + 1)); echo "FAIL: the rule of a denied lesson stays"; }

# the cap on a reply: more than 3 lines while a run is open is refused 1 time
want "3 lines or fewer" sh -c "printf '%s' '{\"stop_hook_active\":false,\"last_assistant_message\":\"one\\ntwo\\nthree\\nfour\"}' | node '$HERE/desk.mjs' cap"
printf '%s' '{"stop_hook_active":false,"last_assistant_message":"one\ntwo\nthree\nfour"}' | node "$HERE/desk.mjs" cap > /dev/null 2>&1; [ $? -eq 2 ] || { fails=$((fails + 1)); echo "FAIL: a reply of 4 lines is not refused with exit 2"; }
printf '%s' '{"stop_hook_active":false,"last_assistant_message":"one\n\ntwo\nthree"}' | node "$HERE/desk.mjs" cap > /dev/null 2>&1; [ $? -eq 0 ] || { fails=$((fails + 1)); echo "FAIL: a reply of 3 lines is refused"; }
printf '%s' '{"stop_hook_active":true,"last_assistant_message":"1\n2\n3\n4\n5"}' | node "$HERE/desk.mjs" cap > /dev/null 2>&1; [ $? -eq 0 ] || { fails=$((fails + 1)); echo "FAIL: the cap refuses a second time"; }
printf '%s\n%s\n' '{"type":"user","message":{"content":"go"}}' '{"type":"assistant","message":{"content":[{"type":"text","text":"a\nb\nc\nd\ne"}]}}' > talk.jsonl
printf '%s' "{\"stop_hook_active\":false,\"transcript_path\":\"$PWD/talk.jsonl\"}" | node "$HERE/desk.mjs" cap > /dev/null 2>&1; [ $? -eq 2 ] || { fails=$((fails + 1)); echo "FAIL: the cap does not read the last reply from the session file"; }
printf '%s' 'not json' | node "$HERE/desk.mjs" cap > /dev/null 2>&1; [ $? -eq 0 ] || { fails=$((fails + 1)); echo "FAIL: the cap blocks on input that it cannot read"; }
n=$((n + 5))

cd / && rm -rf "$T"
echo "$n cases, $fails failed"
[ "$fails" -eq 0 ]
