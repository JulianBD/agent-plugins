# workloop

Minimal plaintext workloop plugin following the [Agent Plugins](https://agent-plugins.org/) 1.0.0 specification (root `plugin.json` + `skills/<name>/{SKILL.md,scripts/}`), plus native Claude Code plugin/hook support.

## Install

```text
/plugin install workloop --marketplace JulianBD/agent-plugins
```

Or via CLI:

```bash
claude plugin install workloop --marketplace JulianBD/agent-plugins
```

## Structure

- **3 commands**: `/frame`, `/sync`, `/prove`
- **4 skills** (1 Bash 3.2 + `jq` + `awk` script each, `<= 250` lines):
  - `skills/frame/` — environment preflight, `store.json` seeding, `you.txt` ambiguity gate
  - `skills/state/` — atomic JSON store API + derived `WxH` 2D plaintext viewport renderer (default `60x60`)
  - `skills/guard/` — secret/destructive/BSD hazard linting, hard budget cap, 2-fail stagnation breaker
  - `skills/prove/` — verify commands, `path:line` + quote-window witnesses, required/deleted/banned-phrase checks, clean-tree audit

## Tests

From the repository root:

```bash
./tests/workloop/store/test_store.sh
./tests/workloop/views/test_views.sh
./tests/workloop/sessions/test_sessions.sh
```
