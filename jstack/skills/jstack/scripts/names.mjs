#!/usr/bin/env node
// names.mjs — each `desk.mjs <command>` and each `--flag` that a text of the plugin names is in the tool.
//
// Reads each SKILL.md and each page of docs/, and the tool itself: its commands, and the table FLAGS
// that says which command has which flag. A flag beside a command must be a flag of that command.
// A new agent wrote the first form of this check in the run "jstack on itself".
//
// Usage: node names.mjs        Exit 1 when a name is not in the tool.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN = path.join(HERE, '..', '..', '..');
const tool = fs.readFileSync(path.join(HERE, 'desk.mjs'), 'utf8');
const commands = new Set([...tool.matchAll(/^commands\.([a-z]+)\s*=/gm)].map((m) => m[1]));
// the table of flags: `name: { flag: 1, 'other-flag': 1 }` inside `const FLAGS = { ... };`
const table = (tool.match(/const FLAGS = \{([\s\S]*?)\n\};/) || [, ''])[1];
const flagsOf = {}; const all = new Set(['desk', 'by']);
for (const m of table.matchAll(/([a-z]+): \{([^}]*)\}/g)) {
  flagsOf[m[1]] = new Set([...m[2].matchAll(/'?([a-z]+(?:-[a-z]+)*)'?\s*:/g)].map((x) => x[1]));
  for (const f of flagsOf[m[1]]) all.add(f);
}
// A flag on a line that is plainly a command of another program is not a flag of desk.mjs.
const other = /\bgit (status|rev-parse|checkout|log|add|commit|push|ls-files)\b|\b(sed|date|grep) --version\b|\bclaude plugin\b|\bmap\.mjs\b|\bnode --/;
// Read by eye and set aside: a verb of a sentence after the name of the tool.
const prose = { command: { refuses: 'a verb', writes: 'a verb', prints: 'a verb', takes: 'a verb', finds: 'a verb', makes: 'a verb', runs: 'a verb', reads: 'a verb', is: 'a verb', has: 'a verb', and: 'a word', or: 'a word', in: 'a word', on: 'a word', help: 'the help command' }, flag: {} };

const files = [];
for (const s of fs.readdirSync(path.join(PLUGIN, 'skills')).sort()) { const f = path.join(PLUGIN, 'skills', s, 'SKILL.md'); if (fs.existsSync(f)) files.push([s, f]); }
const walk = (d) => { for (const e of fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(md|sh)$/.test(e.name)) files.push([path.relative(PLUGIN, p), p]); } };
walk(path.join(PLUGIN, 'docs'));

let bad = 0; const seen = { command: new Map(), flag: new Map() }; const misfits = [];
const note = (kind, name, where, ok) => { const k = seen[kind]; if (!k.has(name)) k.set(name, { ok, where: [] }); k.get(name).where.push(where); };
for (const [label, f] of files) {
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    const where = `${label}:${i + 1}`;
    const cmds = [...line.matchAll(/desk\.mjs[`"']?\s+([a-z]+)\b/g)].map((m) => m[1]);
    for (const c of cmds) note('command', c, where, commands.has(c));
    if (other.test(line)) return;
    const flags = [...line.matchAll(/(?<![\w-])--([a-z]+(?:-[a-z]+)*)(?![a-z-])/g)].map((m) => m[1]);
    for (const fl of flags) note('flag', fl, where, all.has(fl));
    // a line with exactly 1 command of the tool: each of its flags belongs to that command
    const real = cmds.filter((c) => commands.has(c));
    if (real.length === 1 && flagsOf[real[0]]) for (const fl of flags) if (all.has(fl) && !flagsOf[real[0]].has(fl) && !['desk', 'by'].includes(fl)) misfits.push(`${where}: --${fl} is not a flag of ${real[0]}`);
  });
}
for (const kind of ['command', 'flag']) for (const [name, v] of [...seen[kind]].sort()) {
  const aside = !v.ok && prose[kind][name];
  if (!v.ok && !aside) { bad++; console.log(`MISS ${kind} ${kind === 'flag' ? '--' : ''}${name}   ${v.where.length} place(s): ${v.where.slice(0, 6).join(', ')}${v.where.length > 6 ? ', …' : ''}`); }
}
for (const m of misfits) { bad++; console.log('MISS ' + m); }
const real = [...seen.command].filter(([, v]) => v.ok).length;
console.log(`${files.length} texts; ${real} command name(s), ${seen.flag.size} flag name(s), ${bad} not in the tool`);
process.exit(bad ? 1 : 0);
