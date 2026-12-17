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

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HUB = path.join(HERE, '..');
const SKILLS = path.join(HUB, '..');
const sig = JSON.parse(fs.readFileSync(path.join(HUB, 'references', 'signature.json'), 'utf8'));
const needs = JSON.parse(fs.readFileSync(path.join(HUB, 'references', 'responsibilities.json'), 'utf8')).responsibilities;
const flows = JSON.parse(fs.readFileSync(path.join(HUB, 'references', 'workflows.json'), 'utf8')).workflows;
const want = process.argv[2] || 'all';
if (!['all', 'skills', 'needs', 'rules', 'check'].includes(want)) { console.error(`no view "${want}". The views are: skills, needs, rules, check. With no argument: all.`); process.exit(1); }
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
if (errors.length) { console.log(''); for (const e of errors) console.log('error  ' + e); }
console.log(`\n${folders.length} skills, ${arrows.length} arrows, ${forms.length} forms, ${flows.length} workflows, ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);
