#!/usr/bin/env bash
# frame.sh — preflight environment & workspace, seed store.json, render brief + you.txt
set -euo pipefail

WORKLOOP_DIR="${WORKLOOP_DIR:-./.workloop}"
STORE="$WORKLOOP_DIR/store.json"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
STATE_SH="$SCRIPT_DIR/../../state/scripts/state.sh"

MODE="strict"
GOAL=""
VIEWPORT=""
CHECK_ONLY=0

while [ "$#" -gt 0 ]; do
  case "$1" in
    --mode) MODE="${2:-strict}"; shift 2 ;;
    --goal) GOAL="${2:-}"; shift 2 ;;
    --viewport) VIEWPORT="${2:-}"; shift 2 ;;
    --check) CHECK_ONLY=1; shift ;;
    *) shift ;;
  esac
done

mkdir -p "$WORKLOOP_DIR/views"

# 1. Environment preflight (deterministic — no guessing)
OS_NAME="$(uname -s 2>/dev/null || echo unknown)"
if sed --version >/dev/null 2>&1; then
  SED_FLAVOR="gnu"
else
  SED_FLAVOR="bsd"
fi
BASH_VER="${BASH_VERSION%%(*}"
GIT_BRANCH="none"
GIT_DIRTY="false"
GIT_HEAD=""
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  GIT_BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo detached)"
  GIT_HEAD="$(git rev-parse --short HEAD 2>/dev/null || echo "")"
  if [ -n "$(git status --porcelain 2>/dev/null)" ]; then
    GIT_DIRTY="true"
  fi
fi

has_tool() { command -v "$1" >/dev/null 2>&1 && echo "true" || echo "false"; }
T_JQ="$(has_tool jq)"
T_AWK="$(has_tool awk)"
T_GIT="$(has_tool git)"
T_CURL="$(has_tool curl)"
T_RG="$(has_tool rg)"

if [ "$T_JQ" != "true" ]; then
  echo "frame.sh: jq is required but missing from PATH" >&2
  exit 2
fi

TODAY="$(date +%Y-%m-%d)"

# 2. Seed store.json if absent
if [ ! -f "$STORE" ]; then
  DEFAULT_VIEWS='[
    {"name":"brief","w":60,"h":60,"layout":["header","split:goal|rules","list:deliverables","list:non_goals"]},
    {"name":"state","w":60,"h":60,"layout":["header","bar:phases","table:env","list:asks","list:log"]},
    {"name":"proof","w":80,"h":30,"layout":["header","table:checks","table:witnesses","list:conflicts"]},
    {"name":"hud","w":40,"h":14,"layout":["header","bar:phases","list:asks"]}
  ]'
  if [ "$MODE" = "explore" ]; then
    PHASES='[{"id":"frame","state":"done","gate":false},{"id":"explore","state":"run","gate":false}]'
  else
    PHASES='[{"id":"frame","state":"done","gate":false},{"id":"work","state":"todo","gate":false},{"id":"prove","state":"todo","gate":true}]'
  fi
  jq -n \
    --arg goal "$GOAL" \
    --arg mode "$MODE" \
    --arg today "$TODAY" \
    --argjson views "$DEFAULT_VIEWS" \
    --argjson phases "$PHASES" \
    '{
      version: 1, turn: 1, seq: 0,
      brief: { goal: $goal, mode: $mode, non_goals: [], deliverables: [], verify_cmds: [],
               budget: { max_turns: 20, max_calls: 60, calls: 0 } },
      env: {},
      phases: $phases,
      rules: { required: [], deleted: [], banned_phrases: [], format: "", taste: [], conflicts: [] },
      asks: [], loops: [], views: $views,
      proof: { status: (if $mode == "explore" then "skipped" else "pending" end),
               checks: [], witnesses: [], clean_tree: true, at: $today },
      log: [{ turn: 1, at: $today, summary: ("framed (" + $mode + ")") }]
    }' > "$STORE.tmp.$$"
  mv "$STORE.tmp.$$" "$STORE"
fi

# 3. Update .env (and optional --goal / --mode / --viewport)
ENV_JSON="$(jq -n \
  --arg os "$OS_NAME" --arg sed "$SED_FLAVOR" --arg bash "$BASH_VER" \
  --arg br "$GIT_BRANCH" --arg head "$GIT_HEAD" --argjson dirty "$GIT_DIRTY" \
  --argjson jq "$T_JQ" --argjson awk "$T_AWK" --argjson git "$T_GIT" \
  --argjson curl "$T_CURL" --argjson rg "$T_RG" \
  '{ os:$os, sed_flavor:$sed, bash_ver:$bash, git_branch:$br, dirty:$dirty,
     checkpoint:$head, tools:{jq:$jq, awk:$awk, git:$git, curl:$curl, rg:$rg} }')"

jq --argjson env "$ENV_JSON" --arg goal "$GOAL" --arg mode "$MODE" \
  '.env = $env
   | (if $goal != "" then .brief.goal = $goal else . end)
   | (if $mode != "" then .brief.mode = $mode else . end)' \
  "$STORE" > "$STORE.tmp.$$"
mv "$STORE.tmp.$$" "$STORE"

if [ -n "$VIEWPORT" ]; then
  VW="${VIEWPORT%x*}"
  VH="${VIEWPORT#*x}"
  jq --argjson w "$VW" --argjson h "$VH" \
    '.views |= map(if .name == "brief" or .name == "state" then .w = $w | .h = $h else . end)' \
    "$STORE" > "$STORE.tmp.$$"
  mv "$STORE.tmp.$$" "$STORE"
fi

# 4. Strict pre-execution check if --check requested
if [ "$CHECK_ONLY" -eq 1 ]; then
  CUR_MODE="$(jq -r '.brief.mode' "$STORE")"
  CUR_GOAL="$(jq -r '.brief.goal' "$STORE")"
  VC_LEN="$(jq '.brief.verify_cmds | length' "$STORE")"
  if [ "$CUR_MODE" = "strict" ] && { [ -z "$CUR_GOAL" ] || [ "$VC_LEN" -eq 0 ]; }; then
    echo "frame.sh: strict mode requires non-empty brief.goal and brief.verify_cmds" >&2
    exit 2
  fi
fi

# 5. Render derived views + controlled you.txt if state.sh exists
if [ -x "$STATE_SH" ]; then
  WORKLOOP_DIR="$WORKLOOP_DIR" "$STATE_SH" render >/dev/null
fi

echo "framed: mode=$(jq -r '.brief.mode' "$STORE") os=$OS_NAME sed=$SED_FLAVOR bash=$BASH_VER git=$GIT_BRANCH"
