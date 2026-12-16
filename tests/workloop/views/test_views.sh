#!/usr/bin/env bash
# WS-B tests: Plaintext React 2D viewport renderer across 40x14, 60x60, 80x30, 100x45 + stress overflow
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)/workloop"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

export WORKLOOP_DIR="$TMP/.workloop"
STATE="$ROOT/skills/state/scripts/state.sh"
mkdir -p "$WORKLOOP_DIR/views"
cp "$ROOT/skills/state/references/fixture.code.json" "$WORKLOOP_DIR/store.json"

assert_bounds() {
  local file="$1" maxw="$2" maxh="$3"
  local lines max_len
  lines="$(wc -l < "$file" | tr -d ' ')"
  max_len="$(awk '{ if(length($0)>m) m=length($0) } END{ print m+0 }' "$file")"
  [ "$lines" -le "$maxh" ] || { echo "FAIL $file: $lines lines > $maxh"; exit 1; }
  [ "$max_len" -le "$maxw" ] || { echo "FAIL $file: width $max_len > $maxw"; exit 1; }
}

# 1. Render all default views on fixture.code.json
"$STATE" render >/dev/null
assert_bounds "$WORKLOOP_DIR/views/brief.txt" 60 60
assert_bounds "$WORKLOOP_DIR/views/state.txt" 60 60
assert_bounds "$WORKLOOP_DIR/views/proof.txt" 80 30
assert_bounds "$WORKLOOP_DIR/views/hud.txt"   40 14
echo "PASS ws-b.1: default viewports (60x60, 80x30, 40x14) strictly bounded"

# 2. Live viewport resize to 100x45 and 30x10
"$STATE" viewport state 100x45 >/dev/null
assert_bounds "$WORKLOOP_DIR/views/state.txt" 100 45
"$STATE" viewport hud 30x10 >/dev/null
assert_bounds "$WORKLOOP_DIR/views/hud.txt" 30 10
echo "PASS ws-b.2: live viewport resize (100x45 and 30x10) strictly bounded"

# 3. Stress test: 120-char URL + 40 log rows into tiny 40x12 viewport -> must fold with "... (+N more)"
"$STATE" set '.brief.goal = "https://example.com/very/long/path/that/exceeds/one/hundred/and/twenty/characters/to/verify/wrapping/works/cleanly/without/overflow"'
"$STATE" set '.log = [range(1;41) | {turn:., at:"2026-12-15", summary:("log entry number " + tostring)}]'
"$STATE" viewport state 40x12 >/dev/null
assert_bounds "$WORKLOOP_DIR/views/state.txt" 40 12
grep -Fq "... (+" "$WORKLOOP_DIR/views/state.txt" || { echo "FAIL: expected overflow fold indicator"; exit 1; }
echo "PASS ws-b.3: 120-char wrap + 40-row overflow folds cleanly into 40x12"

# 4. Explore fixture render
cp "$ROOT/skills/state/references/fixture.explore.json" "$WORKLOOP_DIR/store.json"
"$STATE" render >/dev/null
assert_bounds "$WORKLOOP_DIR/views/hud.txt" 40 14
assert_bounds "$WORKLOOP_DIR/views/state.txt" 60 30
echo "PASS ws-b.4: fixture.explore.json renders cleanly"
