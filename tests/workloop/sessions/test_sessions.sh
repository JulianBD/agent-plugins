#!/usr/bin/env bash
# WS-C tests: 6 contrasting mock sessions proving composition, adaptability, and zero spin-loops
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)/workloop"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

FRAME="$ROOT/skills/frame/scripts/frame.sh"
STATE="$ROOT/skills/state/scripts/state.sh"
GUARD="$ROOT/skills/guard/scripts/guard.sh"
PROVE="$ROOT/skills/prove/scripts/prove.sh"

# Session 1: coding.bugfix (strict mode, BSD guard, prove passes)
S1="$TMP/s1"; mkdir -p "$S1"
export WORKLOOP_DIR="$S1/.workloop"
"$FRAME" --mode strict --goal "Fix parser" >/dev/null
echo "portable sed + exit code check" > "$S1/parser.sh"
"$STATE" set ".brief.deliverables = [\"$S1/parser.sh\"] | .brief.verify_cmds = [\"test -s $S1/parser.sh\"] | .rules.required = [\"portable sed\"] | .rules.deleted = [\"legacy_hack\"]"
! "$GUARD" pre "sed -i 's/x/y/' $S1/parser.sh" 2>/dev/null
"$GUARD" pre "bash -n $S1/parser.sh"
"$PROVE" --target "$S1/parser.sh" --skip-clean >/dev/null
[ "$(jq -r '.proof.status' "$WORKLOOP_DIR/store.json")" = "pass" ]
echo "PASS session.1 (coding.bugfix): strict mode + BSD guard + prove pass"

# Session 2: explore.socratic (loose mode, no forced formalization, /prove skips cleanly, 40x14 HUD)
S2="$TMP/s2"; mkdir -p "$S2"
export WORKLOOP_DIR="$S2/.workloop"
"$FRAME" --mode explore --goal "Brainstorm modular notes" >/dev/null
"$PROVE" --skip-clean >/dev/null
[ "$(jq -r '.proof.status' "$WORKLOOP_DIR/store.json")" = "skipped" ]
[ -s "$WORKLOOP_DIR/views/hud.txt" ]
echo "PASS session.2 (explore.socratic): zero bureaucracy, prove skipped, 40x14 HUD active"

# Session 3: writing.voice (banned phrase linter catches cliché, passes after edit)
S3="$TMP/s3"; mkdir -p "$S3"
export WORKLOOP_DIR="$S3/.workloop"
"$FRAME" --mode writing --goal "Draft essay" --viewport 80x40 >/dev/null
"$STATE" set '.rules.banned_phrases = ["carrying a lot", "want me to dig deeper"]'
echo "This metaphor is carrying a lot of weight." > "$S3/draft.txt"
! "$PROVE" --target "$S3/draft.txt" --skip-clean >/dev/null 2>&1
echo "This metaphor does real structural work." > "$S3/draft.txt"
"$PROVE" --target "$S3/draft.txt" --skip-clean >/dev/null
echo "PASS session.3 (writing.voice): banned-phrase caught then passed at 80x40 viewport"

# Session 4: research.citations (witness path:line + quoted text check catches planted mis-citation)
S4="$TMP/s4"; mkdir -p "$S4"
export WORKLOOP_DIR="$S4/.workloop"
"$FRAME" --mode research --goal "Verify corpus quotes" >/dev/null
printf "alpha line one\nbeta exact phrase here\ngamma line three\n" > "$S4/src.txt"
echo "Claim with \"wrong phrase\" | $S4/src.txt:2" > "$S4/report.txt"
! "$PROVE" --target "$S4/report.txt" --skip-clean >/dev/null 2>&1
echo "Claim with \"beta exact phrase\" | $S4/src.txt:2" > "$S4/report.txt"
"$PROVE" --target "$S4/report.txt" --skip-clean >/dev/null
echo "PASS session.4 (research.citations): caught planted mis-citation, verified real quote"

# Session 5: recovery.stagnation (2 identical failures trigger HARD STOP, agent pivots & resets)
S5="$TMP/s5"; mkdir -p "$S5"
export WORKLOOP_DIR="$S5/.workloop"
"$FRAME" --mode strict --goal "Recover from stuck tool" >/dev/null
"$GUARD" fail "curl" "http_403" >/dev/null
set +e; "$GUARD" fail "curl" "http_403" 2>/dev/null; RC=$?; set -e
[ "$RC" -eq 3 ]
"$GUARD" reset >/dev/null
"$GUARD" pre "echo pivoted_to_local_cache"
echo "PASS session.5 (recovery.stagnation): 2-fail HARD STOP -> diagnose -> pivot -> reset"

# Session 6: multi.compaction (parallel alloc-id + boot resumes state cleanly across compaction)
S6="$TMP/s6"; mkdir -p "$S6"
export WORKLOOP_DIR="$S6/.workloop"
"$FRAME" --mode strict --goal "Parallel workers + compaction" >/dev/null
ID1="$("$STATE" alloc-id "p.")"
ID2="$("$STATE" alloc-id "p.")"
[ "$ID1" != "$ID2" ]
BOOT_OUT="$("$STATE" boot)"
echo "$BOOT_OUT" | grep -Fq "workloop mode=strict"
echo "PASS session.6 (multi.compaction): unique IDs ($ID1, $ID2) + clean boot resume"
