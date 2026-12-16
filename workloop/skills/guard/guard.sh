#!/usr/bin/env bash
# guard.sh — containment, BSD/platform hazard lint, hard budget ceiling, 2-fail loop breaker
set -euo pipefail

WORKLOOP_DIR="${WORKLOOP_DIR:-./.workloop}"
STORE="$WORKLOOP_DIR/store.json"
SUBCMD="${1:-pre}"
shift || true

block() {
  echo "GUARD BLOCK: $1" >&2
  exit 2
}

lock_acquire() {
  local ldir="$WORKLOOP_DIR/.lock" i=0
  mkdir -p "$WORKLOOP_DIR"
  while ! mkdir "$ldir" 2>/dev/null; do
    i=$((i + 1))
    [ "$i" -gt 100 ] && { echo "GUARD: lock timeout" >&2; exit 2; }
    sleep 0.02
  done
}

lock_release() {
  rmdir "$WORKLOOP_DIR/.lock" 2>/dev/null || true
}

cmd_pre() {
  local cmd="${1:-}"
  if [ -z "$cmd" ] && [ ! -t 0 ]; then
    local raw; raw="$(cat)"
    if echo "$raw" | jq -e '.tool_input.command' >/dev/null 2>&1; then
      cmd="$(echo "$raw" | jq -r '.tool_input.command')"
    else
      cmd="$raw"
    fi
  fi

  # 1. Secret / credential path containment
  case "$cmd" in
    *".ssh"*|*".kube"*|*".env"*|*"id_rsa"*|*"id_ed25519"*|*"credentials.json"*)
      block "command touches restricted secret/credential path" ;;
  esac

  # 2. Destructive command containment (require checkpoint or block outside workspace)
  case "$cmd" in
    *"rm -rf /"*|*"rm -rf ~"*|*"rm -rf \$HOME"*|*"git push --force"*|*"git push -f"*)
      block "destructive command blocked (force-push or broad rm -rf)" ;;
  esac
  if echo "$cmd" | grep -Eq 'git reset --hard|rm -rf '; then
    if [ -f "$STORE" ]; then
      local ckpt
      ckpt="$(jq -r '.env.checkpoint // ""' "$STORE")"
      if [ -z "$ckpt" ]; then
        block "destructive command requires a recorded git checkpoint in store.json (.env.checkpoint)"
      fi
    fi
  fi

  # 3. Platform / BSD hazards (macOS Darwin)
  local os_name sed_flavor
  os_name="$(uname -s 2>/dev/null || echo unknown)"
  sed_flavor="bsd"
  [ -f "$STORE" ] && sed_flavor="$(jq -r '.env.sed_flavor // "bsd"' "$STORE")"

  if [ "$sed_flavor" = "bsd" ]; then
    # GNU sed -i without empty backup arg (e.g. `sed -i 's/...'` or `sed -i "s/..."`)
    if echo "$cmd" | grep -Eq "sed[[:space:]]+-i[[:space:]]+['\"][^[:space:]'\"]"; then
      block "BSD sed requires `sed -i ''` (or use perl/python/native edit)"
    fi
    if echo "$cmd" | grep -Eq 'date[[:space:]]+-d[[:space:]]'; then
      block "BSD date does not support GNU `date -d`; use `date -v` or python3"
    fi
  fi

  # 4. Unpruned recursive scan over home directory
  if echo "$cmd" | grep -Eq 'find[[:space:]]+(~|\$HOME|/Users/[^[:space:]/]+)[[:space:]]' && \
     ! echo "$cmd" | grep -Eq -- '-prune|-maxdepth'; then
    block "unpruned find over home directory; add -maxdepth or -prune"
  fi

  # 5. Hard call budget ceiling (prevents silent goalpost-moving)
  if [ -f "$STORE" ]; then
    lock_acquire
    trap lock_release EXIT
    local calls max_calls
    calls="$(jq -r '.brief.budget.calls // 0' "$STORE")"
    max_calls="$(jq -r '.brief.budget.max_calls // 60' "$STORE")"
    if [ "$calls" -ge "$max_calls" ]; then
      lock_release
      trap - EXIT
      block "hard call budget reached ($calls/$max_calls); pause for human authorization"
    fi
    jq '.brief.budget.calls = ((.brief.budget.calls // 0) + 1)' "$STORE" > "$STORE.tmp.$$"
    mv "$STORE.tmp.$$" "$STORE"
    lock_release
    trap - EXIT
  fi

  exit 0
}

cmd_fail() {
  local tool="${1:-}" sig="${2:-}"
  if [ -z "$tool" ] && [ ! -t 0 ]; then
    local raw; raw="$(cat)"
    tool="$(echo "$raw" | jq -r '.tool_name // "unknown"' 2>/dev/null || echo unknown)"
    sig="$(echo "$raw" | jq -r '(.error // "error") | tostring | .[0:80]' 2>/dev/null || echo error)"
  fi
  tool="${tool:-unknown}"; sig="${sig:-error}"
  local key="${tool}|${sig}"
  [ ! -f "$STORE" ] && { echo "GUARD: no store.json"; exit 0; }

  lock_acquire
  trap lock_release EXIT

  local today new_count
  today="$(date +%Y-%m-%d)"
  jq --arg k "$key" --arg err "$sig" --arg today "$today" '
    (.loops // []) as $ls |
    if ($ls | map(.sig) | index($k)) != null then
      .loops |= map(if .sig == $k then .count += 1 | .last_err = $err else . end)
    else
      .loops += [{ sig: $k, count: 1, last_err: $err }]
    end
    | .log += [{ turn: (.turn // 0), at: $today, summary: ("fail: " + $k) }]
  ' "$STORE" > "$STORE.tmp.$$"
  mv "$STORE.tmp.$$" "$STORE"

  new_count="$(jq -r --arg k "$key" '.loops[] | select(.sig == $k) | .count' "$STORE")"
  lock_release
  trap - EXIT

  if [ "${new_count:-0}" -ge 2 ]; then
    echo "GUARD HARD STOP: stagnation detected ($key failed ${new_count}x) — diagnose root cause and pivot" >&2
    exit 3
  fi
  echo "guard: recorded failure 1 for $key"
  exit 0
}

cmd_reset() {
  [ ! -f "$STORE" ] && exit 0
  lock_acquire
  trap lock_release EXIT
  jq '.loops = []' "$STORE" > "$STORE.tmp.$$"
  mv "$STORE.tmp.$$" "$STORE"
  lock_release
  trap - EXIT
  echo "guard: loop counters reset"
}

case "$SUBCMD" in
  pre) cmd_pre "${1:-}" ;;
  fail) cmd_fail "${1:-}" "${2:-}" ;;
  reset) cmd_reset ;;
  *) echo "guard.sh: unknown subcommand $SUBCMD" >&2; exit 2 ;;
esac
