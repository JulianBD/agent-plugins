# Agents — plugins/jstack

Start with [README.md](./README.md), then read [skills/jstack/SKILL.md](./skills/jstack/SKILL.md) before you use or change the plugin. The layout rules for every plugin here are in [../README.md](../README.md).

## Agent Instructions

- **Keep the 4 in step.** A skill folder, its arrow in `skills/jstack/references/signature.json`, the workflows that name it, and the row of "Which skill" in `skills/jstack/SKILL.md` describe one thing. Change them in the same edit.
- **After any change, run the 4 checks** and correct each error. The third and the fourth need the `research` and `fractal-ingest` plugins beside this one: run them from `plugins/` of the maths workspace, where a link to this plugin stands.

  ```sh
  node jstack/skills/jstack/scripts/map.mjs
  sh jstack/skills/jstack/scripts/desk.test.sh
  node research/skills/research/scripts/research.mjs compose jstack/skills/jstack/references/signature.json jstack/skills/jstack/references/workflows.json
  for f in jstack/skills/*/SKILL.md; do node fractal-ingest/skills/fractal-ingest/scripts/style-check.mjs "$f" | tail -1; done
  ```

  The style check reads the frontmatter and the tables as prose. An error there is not a fault. An error in a sentence of the body is.
- **Test a change to `desk.mjs` on a desk in the scratchpad,** with `--desk`. Try the refusal that you changed and 3 good cases. Do not test on the `Desk/` of the workspace.
- **Do not weaken a refusal to let a run pass.** If a refusal stops good work, make the case a stated option and say so in the skill.
- **A rule moves up, not down.** When the tool starts to hold a rule, change its "Held by" in `references/rules.md` and take the sentence out of each skill that said it.
- **The files in `assets/` are forms.** `desk.mjs init` copies them and never overwrites. A change there does not reach a desk that exists.
- **`responsibilities.json` is a record of the profile of 2026-12-15.** Do not edit its counts. A new profile adds fields beside them.
- **Refer to another plugin by name,** never by path. No file here names a path above this folder or a home folder.
- **A skill has one `SKILL.md` of 6000 bytes or fewer,** with a picture first. `map.mjs` checks both.
