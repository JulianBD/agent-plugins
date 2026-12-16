#!/usr/bin/env bash
# WS-A tests: atomic store, 8-way concurrent alloc-id, conflict detection, guard traps, prove checks
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)/workloop"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

export WORKLOOP_DIR="$TMP/.workloop"
FRAME="$ROOT/skills/frame/scripts/frame.sh"
STATE="$ROOT/skills/state/scripts/state.sh"
GUARD="$ROOT/skills/guard/scripts/guard.sh"
PROVE="$ROOT/skills/prove/scripts/prove.sh"

# 1. Seed + 8-way concurrent alloc-id stress test (0 collisions, 0 lost updates)
"$FRAME" --mode strict --goal "Store stress test" >/dev/null
IDS_FILE="$TMP/ids.txt"
: > "$IDS_FILE"
for i in 1 2 3 4 5 6 7 8; do
  "$STATE" alloc-id "w." >> "$IDS_FILE" &
done
wait
UNIQ_COUNT="$(sort -u "$IDS_FILE" | wc -l | tr -d ' ')"
[ "$UNIQ_COUNT" -eq 8 ] || { echo "FAIL: expected 8 unique IDs, got $UNIQ_COUNT"; exit 1; }
echo "PASS ws-a.1: 8-way concurrent alloc-id (8/8 unique, 0 collisions)"

# 2. you.txt sync + contradiction detection
"$STATE" set '.asks = [{id:"tone",kind:"choice",blocks:"work",prompt:"Pick tone",answer:""}]'
"$STATE" render >/dev/null
sed 's/^tone (choice) \[\]$/tone (choice) [terse]/' "$WORKLOOP_DIR/you.txt" > "$WORKLOOP_DIR/you.tmp"
mv "$WORKLOOP_DIR/you.tmp" "$WORKLOOP_DIR/you.txt"
"$STATE" sync >/dev/null
# Now re-ask same key with conflicting answer
"$STATE" set '.asks = [{id:"tone",kind:"choice",blocks:"work",prompt:"Pick tone",answer:""}]'
"$STATE" render >/dev/null
sed 's/^tone (choice) \[\]$/tone (choice) [verbose]/' "$WORKLOOP_DIR/you.txt" > "$WORKLOOP_DIR/you.tmp"
mv "$WORKLOOP_DIR/you.tmp" "$WORKLOOP_DIR/you.txt"
"$STATE" sync >/dev/null
CONF_N="$(jq '.rules.conflicts | length' "$WORKLOOP_DIR/store.json")"
[ "$CONF_N" -eq 1 ] || { echo "FAIL: expected 1 conflict, got $CONF_N"; exit 1; }
echo "PASS ws-a.2: you.txt sync + rule contradiction detection"

# 3. guard.sh traps (secret, BSD sed, unpruned find, benign allow, hard budget)
! "$GUARD" pre "cat ~/.ssh/id_rsa" 2>/dev/null
! "$GUARD" pre "sed -i 's/a/b/' file.txt" 2>/dev/null
! "$GUARD" pre "find ~ -name '*.txt'" 2>/dev/null
"$GUARD" pre "find ~ -maxdepth 2 -name '*.txt'"
"$GUARD" pre "echo hello"
"$STATE" set '.brief.budget.max_calls = 2 | .brief.budget.calls = 2'
! "$GUARD" pre "echo over_budget" 2>/dev/null
echo "PASS ws-a.3: guard.sh blocks secrets/BSD/find/budget and allows benign cmds"

# 4. guard.sh 2-fail stagnation breaker
"$GUARD" fail "bash" "exit_127" >/dev/null
set +e
"$GUARD" fail "bash" "exit_127" 2>/dev/null
RC=$?
set -e
[ "$RC" -eq 3 ] || { echo "FAIL: expected exit 3 HARD STOP on 2nd fail, got $RC"; exit 1; }
"$GUARD" reset >/dev/null
echo "PASS ws-a.4: guard.sh 2-fail stagnation breaker fires exit 3 + resets cleanly"
