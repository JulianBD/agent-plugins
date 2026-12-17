#!/usr/bin/env node
// map.mjs — the map of jstack, computed from its files.
//
// It joins references/signature.json (the arrows), references/responsibilities.json
// (what a harness must do) and the skill folders. It prints the map, and it
// exits 1 when the three do not agree. Nothing that it prints is stored.
//
// Usage: node map.mjs [skills | needs | rules | check]     (no argument: all)
// Each view runs each check. An argument that is no view exits 1.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkFlows } from './compose.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HUB = path.join(HERE, '..');
const SKILLS = path.join(HUB, '..');
const sig = JSON.parse(fs.readFileSync(path.join(HUB, 'references', 'signature.json'), 'utf8'));
const needs = JSON.parse(fs.readFileSync(path.join(HUB, 'references', 'responsibilities.json'), 'utf8')).responsibilities;
const flows = JSON.parse(fs.readFileSync(path.join(HUB, 'references', 'workflows.json'), 'utf8')).workflows;
const want = process.argv[2] || 'all';
if (!['all', 'skills', 'needs', 'rules', 'check', 'docs'].includes(want)) { console.error(`no view "${want}". The views are: skills, needs, rules, check, docs. With no argument: all.`); process.exit(1); }
const errors = [];

const folders = fs.readdirSync(SKILLS).filter((d) => fs.existsSync(path.join(SKILLS, d, 'SKILL.md'))).sort();
const head = (d) => { const t = fs.readFileSync(path.join(SKILLS, d, 'SKILL.md'), 'utf8'); const m = t.match(/^---\n([\s\S]*?)\n---/); return { text: t, body: t.slice(m ? m[0].length : 0), name: (m?.[1].match(/^name:\s*(.+)$/m) || [])[1]?.trim().replace(/^(["'])(.*)\1$/, '$2'), desc: (m?.[1].match(/^description:\s*(.+)$/m) || [])[1]?.trim() }; };
const arrows = Object.entries(sig.skills);
const forms = Object.entries(sig.forms || {});
const used = new Set([...arrows.map(([, a]) => a.skill), ...forms.map(([, f]) => f.skill)]);

// ---------------------------------------------------------------- the checks
for (const d of folders) {
  const h = head(d);
  if (h.name !== d) errors.push(`skills/${d}: the name in the frontmatter is "${h.name}"`);
  if (!h.desc) errors.push(`skills/${d}: no description`);
  const at = (re) => { const i = h.body.search(re); return i < 0 ? Infinity : i; };       // a picture is first: a fence before the first "## " heading and before the first numbered step
  if (!(at(/^```/m) < Math.min(at(/^## /m), at(/^\d+\. /m)))) errors.push(`skills/${d}: no picture. A skill starts with a picture.`);
  if (!used.has(d)) errors.push(`skills/${d}: no arrow and no form in signature.json names this skill`);
  const bytes = Buffer.byteLength(h.text); if (bytes > 6000) errors.push(`skills/${d}: SKILL.md has ${bytes} bytes. The cap is 6000: move the rest to references/.`);
}
for (const s of used) if (!folders.includes(s)) errors.push(`signature.json names the skill "${s}", and skills/${s}/SKILL.md does not exist`);
const typeNames = new Set(Object.keys(sig.types));
const bare = (t) => t.replace(/^(Dtry|List)<(.+)>$/, '$2');
for (const [n, a] of arrows) {
  for (const t of [...Object.values(a.dom || {}), ...Object.values(a.reads || {}), ...Object.values(a.cod || {})]) if (!typeNames.has(bare(t))) errors.push(`arrow ${n}: the type ${t} has no label in "types"`);
  if (!a.says) errors.push(`arrow ${n}: no sentence in "says"`);
  if (!['tool', 'person', 'prose'].includes(a.by)) errors.push(`arrow ${n}: "by" is tool, person or prose`);
  for (const r of a.answers || []) if (!needs.some((x) => x.name === r)) errors.push(`arrow ${n}: no responsibility "${r}"`);
}
for (const [n, f] of forms) for (const r of f.answers || []) if (!needs.some((x) => x.name === r)) errors.push(`form ${n}: no responsibility "${r}"`);
const rules = fs.readFileSync(path.join(HUB, 'references', 'rules.md'), 'utf8').split('\n').filter((l) => /^\| `/.test(l)).map((l) => l.split('|').map((s) => s.trim()));
for (const r of rules) if (!r[4]) errors.push(`rule ${r[1]}: nothing in "held by"`);
const meets = (r) => [...arrows, ...forms].filter(([, a]) => (a.answers || []).includes(r));
for (const r of needs) if (!meets(r.name).length) errors.push(`no arrow answers ${r.name}`);
for (const r of needs) if (!meets(r.name).some(([, a]) => a.by === 'tool' || a.by === 'person')) errors.push(`${r.name}: prose alone answers it. Nothing fails when an agent skips prose.`);
const inFlow = new Set(); const walk = (e) => { if (typeof e === 'string') inFlow.add(e); else for (const x of e.seq || e.par || [e.map || e.fold]) walk(x); };
flows.forEach((w) => walk(w.expr));

// the workflows typecheck against the arrows
for (const l of checkFlows(sig, flows)) if (!l.ok) errors.push(`workflow ${l.text}`);

// each file that a text names is in the plugin, and no text names a path of a workspace
const PLUGIN = path.join(SKILLS, '..');
const texts = [...folders.map((d) => [path.join(SKILLS, d), 'SKILL.md']), [PLUGIN, 'README.md'], [PLUGIN, 'AGENTS.md']];
const docsDir = path.join(PLUGIN, 'docs');
const walkDocs = (d) => { for (const e of fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []) { if (e.isDirectory()) walkDocs(path.join(d, e.name)); else if (e.name.endsWith('.md')) texts.push([d, e.name]); } };
walkDocs(docsDir);
for (const [dir, name] of texts) {
  const where = path.relative(PLUGIN, path.join(dir, name)); const text = fs.readFileSync(path.join(dir, name), 'utf8');
  for (const m of text.matchAll(/`((?:\.\.?\/)*(?:skills|scripts|references|assets|docs|hooks|guide)\/[\w./-]*\w)`/g)) {
    const p = m[1]; if (/[<>*{]/.test(p)) continue;
    if (!fs.existsSync(path.resolve(dir, p)) && !fs.existsSync(path.resolve(PLUGIN, p)) && !fs.existsSync(path.resolve(HUB, p))) errors.push(`${where}: names \`${p}\`, and no such file is in the plugin`);
  }
  for (const m of text.matchAll(/\]\((\.{1,2}\/[^)#\s]+)(?:#[^)]*)?\)/g)) if (!fs.existsSync(path.resolve(dir, decodeURI(m[1])))) errors.push(`${where}: links to ${m[1]}, and no such file is in the plugin`);
  for (const m of text.matchAll(/`((?:Notes|Research|Books|Papers|plugins)\/[^`]*)`/g)) errors.push(`${where}: names \`${m[1]}\`, a path of a workspace. A plugin names only what it carries.`);
}

// ----------------------------------------------------------------- the views
const pad = (s, n) => String(s).padEnd(n);
if (want === 'all' || want === 'skills') {
  console.log(`skills (${folders.length})  arrow: reads, takes -> gives   [what holds it]\n`);
  for (const d of folders) {
    const mine = arrows.filter(([, a]) => a.skill === d);
    const f = forms.find(([, x]) => x.skill === d);
    if (!mine.length) console.log(`${pad(d, 10)} form: ${f ? f[1].doc : ''}`);
    for (const [n, a] of mine) {
      const w = (o) => Object.entries(o || {}).map(([k, t]) => `${k}: ${t}`).join(', ');
      console.log(`${pad(d, 10)} ${n === d ? '' : n + ': '}${[w(a.reads) && `reads ${w(a.reads)}`, w(a.dom) && `takes ${w(a.dom)}`].filter(Boolean).join('; ') || 'takes nothing'} -> ${w(a.cod) || 'asks on the desk'}   [${a.by}]`);
      console.log(`${pad('', 10)} ${a.says}`);
    }
  }
  console.log(`\nworkflows (${flows.length})\n`);
  const show = (e) => typeof e === 'string' ? e : e.seq ? e.seq.map(show).join(' > ') : e.par ? '(' + e.par.map(show).join(' | ') + ')' : `each ${(e.over || []).join(',')}: ${show(e.map || e.fold)}`;
  for (const w of flows) console.log(`${pad(w.name, 22)} ${show(w.expr)}`);
  const loose = arrows.filter(([n]) => !inFlow.has(n)).map(([n]) => n);
  console.log(`\nnot in a workflow, used alone: ${loose.join(', ')}`);
}
if (want === 'all' || want === 'needs') {
  console.log(`\nwhat a harness must do (${needs.length}), and what answers it\n`);
  for (const r of needs) {
    const m = meets(r.name);
    const g = (b) => m.filter(([, a]) => (a.by || 'prose') === b).map(([n]) => n).join(', ') || '-';
    console.log(`${pad(r.name, 22)} ${pad(r.share + '%', 6)} tool: ${g('tool')}`);
    console.log(`${pad('', 29)} person: ${g('person')}`);
    console.log(`${pad('', 29)} prose: ${g('prose')}`);
  }
  const c = (b) => arrows.filter(([, a]) => a.by === b).length;
  console.log(`\narrows held by the tool: ${c('tool')}; by the person: ${c('person')}; by prose alone: ${c('prose')}`);
}
if (want === 'all' || want === 'rules') {
  const by = {}; for (const r of rules) { const k = (r[4] || '').split(/[:,. ]/)[0]; by[k] = (by[k] || 0) + 1; }
  console.log(`\nrules (${rules.length}): ${Object.entries(by).map(([k, n]) => `${n} held by ${k}`).join(', ')}`);
}
if (want === 'docs') {
  const usageFile = path.join(HUB, 'references', 'usage.json');
  const usage = fs.existsSync(usageFile) ? JSON.parse(fs.readFileSync(usageFile, 'utf8')).skills : {};
  const w = (o) => Object.entries(o || {}).map(([k, t]) => `\`${k}: ${t}\``).join(', ') || 'nothing';
  const inFlows = (n) => flows.filter((f) => { const seen = new Set(); const walkE = (e) => { if (typeof e === 'string') seen.add(e); else for (const x of e.seq || e.par || [e.map || e.fold]) walkE(x); }; walkE(f.expr); return seen.has(n); }).map((f) => f.name);
  const out = ['# The skills of jstack', '',
    'A program printed this page: `node skills/jstack/scripts/map.mjs docs`. Do not edit it. What a skill reads, takes and gives is in `skills/jstack/references/signature.json`. The words to type and the mistake to skip are in `skills/jstack/references/usage.json`. The full text of a skill is its `SKILL.md`.', '',
    'How to read a section:', '',
    '- **Reads** names the wires that the skill needs and leaves as they are. **Takes** names the wires that it uses up. **Gives** names the wires that it makes. A wire is a name and a type: [compose.md](./compose.md) says what the types are.',
    '- **Held by** says what holds an agent to the skill: `tool` (the tool refuses or fails), `person` (your answer or verdict decides), or `prose` (nothing fails when an agent skips it).',
    '- **You type** is a message that starts the skill. The line under it says which words do the work.', '',
    `${folders.length} skills, in the order of the alphabet.`, ''];
  for (const d of folders) {
    const mine = arrows.filter(([, a]) => a.skill === d); const form = forms.find(([, f]) => f.skill === d); const u = usage[d];
    if (!u) errors.push(`usage.json has no entry for the skill ${d}`);
    out.push(`## ${d}`, '', head(d).desc || '', '');
    if (u) out.push('**You type:**', '', '```text', u.say, '```', '', u.gloss, '');
    for (const [n, a] of mine) {
      out.push(`**The arrow \`${n}\`.** ${a.says}`, '', `- Reads: ${w(a.reads)}`, `- Takes: ${w(a.dom)}`, `- Gives: ${w(a.cod)}`, `- Held by: \`${a.by}\`${a.run ? `, through \`${a.run}\`` : ''}`, `- Answers: ${(a.answers || []).map((x) => '`' + x + '`').join(', ')}`, `- In the workflows: ${inFlows(n).map((x) => '`' + x + '`').join(', ') || 'none; it is used alone'}`, '');
    }
    if (!mine.length && form) out.push(`**A form, not an arrow.** ${form[1].doc}`, '');
    if (u) out.push(`**The mistake to skip:** ${u.pitfall}`, '', `**In the guide:** [${u.step}](./guide/${u.step}.md). **The skill text:** [SKILL.md](../skills/${d}/SKILL.md).`, '');
    if (u && !fs.existsSync(path.join(docsDir, 'guide', u.step + '.md'))) errors.push(`usage.json sends the skill ${d} to the step ${u.step}, and docs/guide/${u.step}.md does not exist`);
  }
  for (const k of Object.keys(usage)) if (!folders.includes(k)) errors.push(`usage.json has an entry for ${k}, and no such skill exists`);
  const page = out.join('\n'); const file = path.join(docsDir, 'skills.md');
  if (process.argv.includes('--check')) {
    const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    if (old !== page) errors.push('docs/skills.md is old: run `node skills/jstack/scripts/map.mjs docs` to print it again');
    else console.log('docs/skills.md is fresh');
  } else { fs.mkdirSync(docsDir, { recursive: true }); fs.writeFileSync(file, page); console.log(`printed docs/skills.md: ${folders.length} skills`); }
}
if (errors.length) { console.log(''); for (const e of errors) console.log('error  ' + e); }
console.log(`\n${folders.length} skills, ${arrows.length} arrows, ${forms.length} forms, ${flows.length} workflows, ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);
