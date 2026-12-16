#!/usr/bin/env bash
# prove.sh — verify reality, witnesses, constraints, taste rules, and clean tree → proof.txt
set -euo pipefail

WORKLOOP_DIR="${WORKLOOP_DIR:-./.workloop}"
STORE="$WORKLOOP_DIR/store.json"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
STATE_SH="$SCRIPT_DIR/../../state/scripts/state.sh"

TARGET=""
SKIP_CLEAN=0

while [ "$#" -gt 0 ]; do
  case "$1" in
    --target) TARGET="${2:-}"; shift 2 ;;
    --skip-clean) SKIP_CLEAN=1; shift ;;
    *) shift ;;
  esac
done

[ ! -f "$STORE" ] && { echo "prove.sh: missing $STORE" >&2; exit 1; }

MODE="$(jq -r '.brief.mode // "strict"' "$STORE")"
TODAY="$(date +%Y-%m-%d)"

if [ "$MODE" = "explore" ]; then
  jq --arg today "$TODAY" '.proof = { status:"skipped", checks:[], witnesses:[], clean_tree:true, at:$today }' \
    "$STORE" > "$STORE.tmp.$$"
  mv "$STORE.tmp.$$" "$STORE"
  [ -x "$STATE_SH" ] && WORKLOOP_DIR="$WORKLOOP_DIR" "$STATE_SH" render proof >/dev/null || true
  echo "prove: skipped (explore mode)"
  exit 0
fi

CHECKS_JSON="[]"
WITNESSES_JSON="[]"
ANY_FAIL=0

add_check() {
  local name="$1" ok="$2" detail="$3"
  [ "$ok" = "false" ] && ANY_FAIL=1
  CHECKS_JSON="$(jq --arg n "$name" --argjson ok "$ok" --arg d "$detail" \
    '. + [{ name:$n, ok:$ok, detail:$d }]' <<< "$CHECKS_JSON")"
}

add_witness() {
  local ref="$1" ok="$2" detail="$3"
  [ "$ok" = "false" ] && ANY_FAIL=1
  WITNESSES_JSON="$(jq --arg r "$ref" --argjson ok "$ok" --arg d "$detail" \
    '. + [{ ref:$r, ok:$ok, detail:$d }]' <<< "$WITNESSES_JSON")"
}

# 1. Run declared verify_cmds[] from brief
VC_COUNT="$(jq '.brief.verify_cmds | length' "$STORE")"
i=0
while [ "$i" -lt "$VC_COUNT" ]; do
  cmd="$(jq -r ".brief.verify_cmds[$i]" "$STORE")"
  if bash -c "$cmd" >/dev/null 2>&1; then
    add_check "cmd.$((i+1))" true "ok: $cmd"
  else
    add_check "cmd.$((i+1))" false "failed: $cmd"
  fi
  i=$((i + 1))
done

# 2. Check deliverables exist
DL_COUNT="$(jq '.brief.deliverables | length' "$STORE")"
i=0
while [ "$i" -lt "$DL_COUNT" ]; do
  dl="$(jq -r ".brief.deliverables[$i]" "$STORE")"
  if [ -e "$dl" ]; then
    add_check "deliverable.$((i+1))" true "exists: $dl"
  else
    add_check "deliverable.$((i+1))" false "missing: $dl"
  fi
  i=$((i + 1))
done

# 3. Target checks: witnesses (path:line + quoted token), required[], deleted[], banned_phrases[]
if [ -n "$TARGET" ]; then
  if [ ! -f "$TARGET" ]; then
    add_check "target" false "missing target file: $TARGET"
  else
    # 3a. Required items must appear
    REQ_COUNT="$(jq '.rules.required | length' "$STORE")"
    i=0
    while [ "$i" -lt "$REQ_COUNT" ]; do
      req="$(jq -r ".rules.required[$i]" "$STORE")"
      if grep -Fq "$req" "$TARGET"; then
        add_check "required.$((i+1))" true "found: $req"
      else
        add_check "required.$((i+1))" false "missing required: $req"
      fi
      i=$((i + 1))
    done

    # 3b. Deleted items must NOT appear
    DEL_COUNT="$(jq '.rules.deleted | length' "$STORE")"
    i=0
    while [ "$i" -lt "$DEL_COUNT" ]; do
      del="$(jq -r ".rules.deleted[$i]" "$STORE")"
      if grep -Fq "$del" "$TARGET"; then
        add_check "deleted.$((i+1))" false "still present: $del"
      else
        add_check "deleted.$((i+1))" true "absent: $del"
      fi
      i=$((i + 1))
    done

    # 3c. Banned phrases (taste/cliché linter)
    BAN_COUNT="$(jq '.rules.banned_phrases | length' "$STORE")"
    i=0
    while [ "$i" -lt "$BAN_COUNT" ]; do
      ban="$(jq -r ".rules.banned_phrases[$i]" "$STORE")"
      if grep -Fiq "$ban" "$TARGET"; then
        add_check "taste.ban.$((i+1))" false "banned phrase found: $ban"
      else
        add_check "taste.ban.$((i+1))" true "clean: $ban"
      fi
      i=$((i + 1))
    done

    # 3d. Witness citation check: lines containing `| <path>:<line>` (optional `"quote"`)
    while IFS= read -r wline; do
      ref="$(echo "$wline" | sed -n 's/.*|[[:space:]]*\([^[:space:]]*:[0-9][0-9]*\).*/\1/p')"
      [ -z "$ref" ] && continue
      wpath="${ref%:*}"
      wln="${ref##*:}"
      if [ ! -f "$wpath" ]; then
        add_witness "$ref" false "file not found"
        continue
      fi
      total_ln="$(wc -l < "$wpath" | tr -d ' ')"
      if [ "$wln" -lt 1 ] || [ "$wln" -gt "$total_ln" ]; then
        add_witness "$ref" false "line $wln out of bounds (1..$total_ln)"
        continue
      fi
      # If line contains a double-quoted snippet, verify it appears within ±1 line window
      quote="$(echo "$wline" | sed -n 's/.*"\([^"][^"]*\)".*/\1/p')"
      if [ -n "$quote" ]; then
        lo=$((wln > 1 ? wln - 1 : 1))
        hi=$((wln + 1))
        if sed -n "${lo},${hi}p" "$wpath" | grep -Fq "$quote"; then
          add_witness "$ref" true "quote verified"
        else
          add_witness "$ref" false "quote not at $ref"
        fi
      else
        add_witness "$ref" true "line exists"
      fi
    done < <(grep -E '\|[[:space:]]*[^[:space:]]+:[0-9]+' "$TARGET" || true)
  fi
fi

# 4. Clean git tree check (unless --skip-clean or not a git repo)
CLEAN_TREE="true"
if [ "$SKIP_CLEAN" -eq 0 ] && git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  UNTRACKED="$(git status --porcelain 2>/dev/null | grep -E '^\?\?' | grep -v '\.workloop/' || true)"
  if [ -n "$UNTRACKED" ]; then
    CLEAN_TREE="false"
    add_check "clean_tree" false "untracked files present"
  else
    add_check "clean_tree" true "0 stray untracked files"
  fi
fi

STATUS="pass"
[ "$ANY_FAIL" -eq 1 ] && STATUS="fail"

jq --arg st "$STATUS" --arg today "$TODAY" \
   --argjson checks "$CHECKS_JSON" --argjson wits "$WITNESSES_JSON" \
   --argjson clean "$CLEAN_TREE" \
  '.proof = { status:$st, checks:$checks, witnesses:$wits, clean_tree:$clean, at:$today }
   | .log += [{ turn:(.turn // 0), at:$today, summary:("prove: " + $st) }]' \
  "$STORE" > "$STORE.tmp.$$"
mv "$STORE.tmp.$$" "$STORE"

[ -x "$STATE_SH" ] && WORKLOOP_DIR="$WORKLOOP_DIR" "$STATE_SH" render proof >/dev/null || true

echo "prove: $STATUS (checks=$(jq 'length' <<< "$CHECKS_JSON") witnesses=$(jq 'length' <<< "$WITNESSES_JSON"))"
[ "$STATUS" = "pass" ] && exit 0 || exit 1
