#!/usr/bin/env bash
# state.sh — central JSON store API + Plaintext React 2D viewport renderer (<= 250 lines)
set -euo pipefail

WORKLOOP_DIR="${WORKLOOP_DIR:-./.workloop}"
STORE="$WORKLOOP_DIR/store.json"
YOU_FILE="$WORKLOOP_DIR/you.txt"
SUBCMD="${1:-boot}"
shift || true

lock_acquire() {
  local ldir="$WORKLOOP_DIR/.lock" i=0
  mkdir -p "$WORKLOOP_DIR/views"
  while ! mkdir "$ldir" 2>/dev/null; do
    i=$((i + 1)); [ "$i" -gt 200 ] && { echo "state.sh: lock timeout" >&2; exit 2; }
    sleep 0.02
  done
}
lock_release() { rmdir "$WORKLOOP_DIR/.lock" 2>/dev/null || true; }

# --- Plaintext React Primitives (jq + awk, strictly bounded to W cols x H rows) ---
render_rule() { awk -v w="$1" -v c="${2:--}" 'BEGIN{s="";for(i=0;i<w;i++)s=s c;print s}'; }

wrap_clip() {
  awk -v w="$1" '{
    line=$0
    if (length(line) <= w) { print line; next }
    while (length(line) > w) {
      cut=w
      for (i=w; i>=int(w*0.5); i--) if (substr(line,i,1)==" ") { cut=i; break }
      if (cut==w && substr(line,w,1)!=" ") { print substr(line,1,w); line=substr(line,w+1) }
      else { print substr(line,1,cut-1); line=substr(line,cut+1); sub(/^ +/,"",line) }
    }
    if (length(line)>0) print line
  }'
}

comp_header() {
  local name="$1" w="$2" mode turn calls maxc
  mode="$(jq -r '.brief.mode // "strict"' "$STORE")"
  turn="$(jq -r '.turn // 0' "$STORE")"
  calls="$(jq -r '.brief.budget.calls // 0' "$STORE")"
  maxc="$(jq -r '.brief.budget.max_calls // 60' "$STORE")"
  awk -v l="$name ($mode)" -v r="t$turn c$calls/$maxc" -v w="$w" 'BEGIN{
    g=w-length(l)-length(r)
    if(g<1) print substr(l " " r,1,w)
    else { p=""; for(i=0;i<g;i++) p=p " "; print l p r }
  }'
  render_rule "$w" "="
}

comp_title() {
  awk -v t="$1" -v w="$2" 'BEGIN{
    r=w-length(t)-1; if(r<1){print substr(t,1,w);exit}
    b=""; for(i=0;i<r;i++) b=b "-"; print t " " b
  }'
}

comp_bar_phases() {
  local w="$1"
  comp_title "phases" "$w"
  jq -r '.phases[] | (if .state=="done" then "x" elif .state=="run" then "o" elif .state=="ask" then "?" elif .state=="block" then "!" else "." end) + (if .gate then "*" else "" end) + " " + .id' "$STORE" \
  | awk -v w="$w" '{
      if(line=="") line=$0
      else if(length(line)+3+length($0)<=w) line=line "   " $0
      else { print substr(line,1,w); line=$0 }
    } END { if(line!="") print substr(line,1,w) }'
}

comp_split() {
  local spec="$1" w="$2" lk="${1%|*}" rk="${1#*|}" colw=$(( ($2 - 3) / 2 ))
  local ltmp="$WORKLOOP_DIR/.l.$$" rtmp="$WORKLOOP_DIR/.r.$$"
  comp_title "$lk" "$colw" > "$ltmp"
  if [ "$lk" = "goal" ]; then jq -r '.brief.goal // "(none)"' "$STORE" | wrap_clip "$colw" >> "$ltmp"
  else jq -r --arg k "$lk" '(.brief[$k] // .rules[$k] // [])[]?' "$STORE" | wrap_clip "$colw" >> "$ltmp"; fi
  comp_title "$rk" "$colw" > "$rtmp"
  if [ "$rk" = "rules" ]; then jq -r '(.rules.taste // [])[] | .key + "=" + .value' "$STORE" | wrap_clip "$colw" >> "$rtmp"
  else jq -r --arg k "$rk" '(.brief[$k] // .rules[$k] // [])[]?' "$STORE" | wrap_clip "$colw" >> "$rtmp"; fi
  awk -v cw="$colw" -v rf="$rtmp" '
    BEGIN { rn=0; while((getline rl < rf)>0) r[++rn]=rl; close(rf) }
    { l[++ln]=$0 }
    END { m=(ln>rn?ln:rn); for(i=1;i<=m;i++) printf "%-*.*s | %-*.*s\n",cw,cw,(i<=ln?l[i]:""),cw,cw,(i<=rn?r[i]:"") }
  ' "$ltmp"
  rm -f "$ltmp" "$rtmp"
}

comp_table() {
  local key="$1" w="$2"
  comp_title "$key" "$w"
  case "$key" in
    env) jq -r '.env | ["os="+(.os//"?"),"sed="+(.sed_flavor//"?"),"bash="+(.bash_ver//"?"),"git="+(.git_branch//"?")] | join("  ")' "$STORE" | wrap_clip "$w" ;;
    checks) jq -r '(.proof.checks // [])[] | (if .ok then "PASS" else "FAIL" end) + "  " + .name + "  " + .detail' "$STORE" | wrap_clip "$w" ;;
    witnesses) jq -r '(.proof.witnesses // [])[] | (if .ok then "OK  " else "BAD " end) + " " + .ref + "  " + .detail' "$STORE" | wrap_clip "$w" ;;
  esac
}

comp_list() {
  local key="$1" w="$2"
  comp_title "$key" "$w"
  case "$key" in
    deliverables|non_goals) jq -r --arg k "$key" '(.brief[$k] // [])[] | "- " + .' "$STORE" | wrap_clip "$w" ;;
    asks) jq -r '(.asks // [])[] | "? " + .id + " [" + .kind + "] " + .prompt' "$STORE" | wrap_clip "$w" ;;
    conflicts) jq -r '(.rules.conflicts // [])[] | "! " + .' "$STORE" | wrap_clip "$w" ;;
    log) jq -r '(.log // [])[-8:][] | "t" + (.turn|tostring) + " " + .summary' "$STORE" | wrap_clip "$w" ;;
  esac
}

render_one_view() {
  local vname="$1" w h out buf="$WORKLOOP_DIR/.buf.$$"
  w="$(jq -r --arg n "$vname" '.views[] | select(.name==$n) | .w' "$STORE")"
  h="$(jq -r --arg n "$vname" '.views[] | select(.name==$n) | .h' "$STORE")"
  [ -z "$w" ] && { echo "state.sh: unknown view $vname" >&2; return 1; }
  out="$WORKLOOP_DIR/views/${vname}.txt"; : > "$buf"
  while IFS= read -r comp; do
    case "$comp" in
      header) comp_header "$vname" "$w" >> "$buf" ;;
      bar:phases) comp_bar_phases "$w" >> "$buf" ;;
      split:*) comp_split "${comp#split:}" "$w" >> "$buf" ;;
      table:*) comp_table "${comp#table:}" "$w" >> "$buf" ;;
      list:*) comp_list "${comp#list:}" "$w" >> "$buf" ;;
    esac
  done < <(jq -r --arg n "$vname" '.views[] | select(.name==$n) | .layout[]' "$STORE")
  awk -v w="$w" -v h="$h" '{ lines[++n]=substr($0,1,w) } END {
    if (n<=h) { for(i=1;i<=n;i++) print lines[i] }
    else { for(i=1;i<=h-1;i++) print lines[i]; printf "... (+%d more)\n", n-(h-1) }
  }' "$buf" > "$out.tmp.$$"
  mv "$out.tmp.$$" "$out"; rm -f "$buf"
}

render_you_form() {
  {
    echo "you.txt — answer inside [ ], then run /sync"
    render_rule 60 "="
    jq -r '(.asks // [])[] | .id + " (" + .kind + ") [" + (.answer // "") + "]\n   " + .prompt' "$STORE" | wrap_clip 60
  } > "$YOU_FILE.tmp.$$"
  mv "$YOU_FILE.tmp.$$" "$YOU_FILE"
}

cmd_render() {
  [ ! -f "$STORE" ] && { echo "state.sh: missing $STORE" >&2; exit 1; }
  mkdir -p "$WORKLOOP_DIR/views"
  if [ -n "${1:-}" ]; then render_one_view "$1"
  else
    while IFS= read -r vn; do [ -n "$vn" ] && render_one_view "$vn"; done < <(jq -r '.views[].name' "$STORE")
    render_you_form
  fi
}

cmd_boot() {
  [ ! -f "$STORE" ] && { echo "workloop: uninitialized (run /frame)"; exit 0; }
  jq -r '"workloop mode=" + .brief.mode + " turn=" + (.turn|tostring) + " calls=" + (.brief.budget.calls|tostring) + "/" + (.brief.budget.max_calls|tostring)' "$STORE"
  jq -r '"asks=" + ((.asks|length)|tostring) + " conflicts=" + ((.rules.conflicts|length)|tostring) + " proof=" + (.proof.status//"pending")' "$STORE"
  echo "views: $WORKLOOP_DIR/views/  form: $YOU_FILE"
}

cmd_sync() {
  [ ! -f "$STORE" ] && { echo "state.sh: missing $STORE" >&2; exit 1; }
  lock_acquire; trap lock_release EXIT
  local today; today="$(date +%Y-%m-%d)"
  if [ -f "$YOU_FILE" ]; then
    while IFS= read -r line; do
      local aid ans
      aid="$(echo "$line" | sed -n 's/^\([a-zA-Z0-9._-][a-zA-Z0-9._-]*\) ([a-z]*) \[\(.*\)\]$/\1/p')"
      ans="$(echo "$line" | sed -n 's/^\([a-zA-Z0-9._-][a-zA-Z0-9._-]*\) ([a-z]*) \[\(.*\)\]$/\2/p' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
      [ -z "$aid" ] || [ -z "$ans" ] && continue
      jq --arg k "$aid" --arg v "$ans" --arg d "$today" '
        ([.rules.taste[] | select(.key == $k and .value != $v)] | length) as $conf |
        (if $conf > 0 then .rules.conflicts += ["conflict on " + $k + ": new=" + $v] else . end)
        | .rules.taste = ([.rules.taste[] | select(.key != $k)] + [{ key:$k, value:$v, at:$d }])
        | .asks = [.asks[] | select(.id != $k)]
      ' "$STORE" > "$STORE.tmp.$$"; mv "$STORE.tmp.$$" "$STORE"
    done < "$YOU_FILE"
  fi
  jq --arg d "$today" '.turn=((.turn//0)+1) | .log+=[{turn:.turn,at:$d,summary:"synced you.txt"}]' "$STORE" > "$STORE.tmp.$$"
  mv "$STORE.tmp.$$" "$STORE"
  lock_release; trap - EXIT
  cmd_render
  echo "synced: turn=$(jq -r '.turn' "$STORE") asks=$(jq '.asks|length' "$STORE") conflicts=$(jq '.rules.conflicts|length' "$STORE")"
}

cmd_set() {
  local expr="${1:?jq expression required}"
  lock_acquire; trap lock_release EXIT
  jq "$expr" "$STORE" > "$STORE.tmp.$$"; jq empty "$STORE.tmp.$$" >/dev/null
  mv "$STORE.tmp.$$" "$STORE"
  lock_release; trap - EXIT
}

cmd_alloc_id() {
  local prefix="${1:-id.}"
  lock_acquire; trap lock_release EXIT
  jq '.seq = ((.seq // 0) + 1)' "$STORE" > "$STORE.tmp.$$"; mv "$STORE.tmp.$$" "$STORE"
  local n; n="$(jq -r '.seq' "$STORE")"
  lock_release; trap - EXIT
  echo "${prefix}${n}"
}

cmd_viewport() {
  local vn="${1:?view name}" wh="${2:?WxH}" w="${2%x*}" h="${2#*x}"
  cmd_set ".views |= map(if .name==\"$vn\" then .w=$w | .h=$h else . end)"
  cmd_render "$vn"
  echo "viewport: $vn -> ${w}x${h}"
}

case "$SUBCMD" in
  boot) cmd_boot ;;
  sync) cmd_sync ;;
  render) cmd_render "${1:-}" ;;
  set) cmd_set "${1:-.}" ;;
  alloc-id) cmd_alloc_id "${1:-id.}" ;;
  viewport) cmd_viewport "${1:-}" "${2:-}" ;;
  *) echo "state.sh: unknown subcommand $SUBCMD" >&2; exit 2 ;;
esac
