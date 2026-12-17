# agent-plugins

Cross-harness plugins following the [Agent Plugins](https://agent-plugins.org/) 1.0.0 specification (with native Claude Code marketplace/plugin support).

## Plugins

- [`workloop/`](./workloop/) — Minimal plaintext workloop (`3` commands: `/frame`, `/sync`, `/prove`; `4` skills: `frame`, `state`, `guard`, `prove`; central `.workloop/store.json` with derived `WxH` 2D plaintext views).
- [`jstack/`](./jstack/) — The owner's working stack: a desk of typed notes in Obsidian as the entry and review surface, a tool that refuses what it can check, and 35 skills that compose as typed arrows. It replaces `workloop`.
