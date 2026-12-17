#!/usr/bin/env node
// desk.mjs — the tool of the jstack desk.
//
// The desk is a folder of notes that a person reads and writes in Obsidian.
// A run is a folder in it. The folder of a note is its type and its
// properties are its fields. This tool is the writer of every derived field
// (check, status, proof.md, review.md) and it checks what an agent writes
// before the desk takes it: the words of a quotation must be on their lines,
// a brief must be whole before work starts, a claim that the person denied
// does not come back.
//
// Usage: node desk.mjs <command> [arguments] [--desk <dir>]
// Run `node desk.mjs help` for the list. No dependencies beyond Node.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const KINDS_ASK = ['bool', 'choice', 'struct', 'free'];
const KINDS_ROW = ['decision', 'claim', 'dead end', 'debt', 'concern', 'attack', 'lesson'];
const MODES = ['loose', 'strict'];
const BLOCKS = ['none', 'work', 'done'];
const CAP = { says: 25, why: 25, question: 20, reading: 60, changed: 100, context: 60 };
const SECTIONS = ['Your words', 'My reading', 'Done means', 'Not this', 'Stop', 'Start from', 'Test case', 'Owns'];
const NEEDS = { loose: ['Your words', 'My reading'], strict: ['Your words', 'My reading', 'Done means', 'Not this', 'Stop'] };

// ------------------------------------------------------------------ arguments
// Each command has a list of its flags. 1: the flag takes the next word as its value. 0: it takes none.
const FLAGS = {
  help: {}, init: {}, brief: {}, sync: {}, lint: {}, rows: {},
  open: { words: 1, 'words-file': 1, mode: 1 },
  ask: { kind: 1, question: 1, choices: 1, fields: 1, blocks: 1, context: 1, 'text-file': 1 },
  row: { kind: 1, says: 1, why: 1, evidence: 1, quote: 1, reason: 1, due: 1, test: 1, closes: 1 },
  prove: { timeout: 1 }, show: { changed: 1 }, status: { hook: 0 }, cap: {},
};
const ONE_LINE = ['says', 'why', 'question', 'context', 'changed', 'reason', 'test', 'due'];
const die = (m) => { console.error('refused: ' + m); process.exit(1); };
process.on('uncaughtException', (e) => { console.error('error: ' + String((e && e.message) || e).split('\n')[0]); process.exit(1); });
const argv = process.argv.slice(2);
const cmd = argv.shift() || 'help';
if (!FLAGS[cmd]) die(`no command "${cmd}". Run: desk.mjs help`);
const pos = []; const opt = {}; const flags = { ...FLAGS[cmd], desk: 1, by: 1 };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (!a.startsWith('--')) { pos.push(a); continue; }
  const eq = a.indexOf('='); const k = eq < 0 ? a.slice(2) : a.slice(2, eq);
  if (cmd === 'ask' && ['default', 'recommend', 'pick', 'suggest'].includes(k)) die('an ask has no default and no pick. The person answers.');
  if (!(k in flags)) die(`${cmd} has no flag --${k}. It has: ${Object.keys(flags).map((f) => '--' + f).join(', ')}`);
  if (!flags[k]) { opt[k] = true; continue; }
  if (eq < 0 && i + 1 >= argv.length) die(`--${k} takes a value, and none is there`);
  opt[k] = eq < 0 ? argv[++i] : a.slice(eq + 1);
  if (ONE_LINE.includes(k) && /[\n\r]/.test(opt[k])) die(`--${k} is one line, and the value holds a new line`);
}
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const by = () => opt.by || process.env.JSTACK_AGENT || 'agent';
const today = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };   // the day of the person, not of UTC
const isDay = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s); const d = m && new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return !!m && d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[3]; };
const sha = (s) => createHash('sha1').update(s).digest('hex').slice(0, 16);
const isFile = (f) => { try { return fs.statSync(f).isFile(); } catch { return false; } };
const fileOf = (flag) => {       // the text of a file that a flag names
  if (!isFile(opt[flag])) die(`--${flag} names ${fs.existsSync(opt[flag]) ? 'a folder' : 'no file'}: ${opt[flag]}`);
  return fs.readFileSync(opt[flag], 'utf8');
};

function findDesk() {
  if (opt.desk || process.env.JSTACK_DESK) return path.resolve(opt.desk || process.env.JSTACK_DESK);
  for (let d = process.cwd(); ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, 'Desk', 'Desk.base'))) return path.join(d, 'Desk');
    if (path.dirname(d) === d) return path.join(process.cwd(), 'Desk');
  }
}
const DESK = findDesk();
const hasDesk = fs.existsSync(path.join(DESK, 'Desk.base'));   // init makes Desk.base, and open runs init
const ROOT = path.dirname(DESK);                       // the workspace: evidence paths start here
const rel = (p) => path.relative(ROOT, p);
const runDir = (run) => {
  if (!run) die('name a run');
  if (!/^[a-z0-9]+([ .-][a-z0-9]+)*(\/sub\/[a-z0-9]+([ .-][a-z0-9]+)*)*$/.test(run)) die(`a run name is short words in lower case, such as "parser bug": ${run}`);
  return path.join(DESK, 'run', run);
};
const needRun = (run) => { const d = runDir(run); if (!fs.existsSync(path.join(d, 'brief.md'))) die(`no run "${run}" on the desk. Open it first.`); return d; };
const checkName = (n) => { if (!/^[a-z0-9]{2,}([.-][a-z0-9]{2,})*$/.test(n || '')) die(`a name is short words joined by dots, with no word of 1 letter: ${n}`); return n; };

// --------------------------------------------------------------------- notes
// A note is frontmatter and a body. The parser reads what Obsidian writes:
// a scalar (bare, or in single or double quotes), an inline list, a block list,
// a block scalar.
function unq(s) {
  s = s.trim();
  if (s === '' || s === 'null' || s === '~') return '';
  if (s.startsWith('"')) { try { return JSON.parse(s); } catch { return s.slice(1, -1); } }
  if (s.startsWith("'") && s.endsWith("'")) return s.slice(1, -1).replace(/''/g, "'");
  return s;
}
function readNote(file) {
  const text = fs.readFileSync(file, 'utf8');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { file, props: {}, body: text, head: [] };
  const head = m[1].split('\n'); const props = {};
  for (let i = 0; i < head.length; i++) {
    const k = head[i].match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!k) continue;
    let v = k[2];
    if (v === '' && i + 1 < head.length && /^\s*-\s/.test(head[i + 1])) {       // a block list, with an indent or with none
      const list = [];
      while (i + 1 < head.length && /^\s*-\s/.test(head[i + 1])) list.push(unq(head[++i].replace(/^\s*-\s/, '')));
      props[k[1]] = list;
    } else if (/^[>|][+-]?$/.test(v.trim())) {                                   // a block scalar: its text
      const text = [];
      while (i + 1 < head.length && /^(\s|$)/.test(head[i + 1])) text.push(head[++i].trim());
      props[k[1]] = text.join(v.trim()[0] === '>' ? ' ' : '\n').trim();
    } else if (/^\[.*\]$/.test(v.trim())) {
      try { props[k[1]] = JSON.parse(v); } catch { props[k[1]] = v.trim().slice(1, -1).split(',').map(unq).filter(Boolean); }
    } else props[k[1]] = unq(v);
  }
  return { file, props, body: m[2], head };
}
const yaml = (v) => Array.isArray(v) ? JSON.stringify(v) : (v === '' || v == null) ? '' : JSON.stringify(String(v));
function writeNote(file, props, body, isNew) {       // isNew: the write fails if the file exists, so that 1 of 2 writers at one time is refused
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const head = Object.entries(props).map(([k, v]) => `${k}: ${yaml(v)}`.trimEnd()).join('\n');
  try { fs.writeFileSync(file, `---\n${head}\n---\n${body || ''}`, { flag: isNew ? 'wx' : 'w' }); } catch (e) { if (e.code !== 'EEXIST') throw e; die(`${rel(file)} exists. A note is not written twice.`); }
}
// Change some properties of a note and leave each other line as the person left it.
function setProps(file, changes) {
  const text = fs.readFileSync(file, 'utf8');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) die(`${rel(file)} has no properties`);
  let head = m[1].split('\n');
  for (const [k, v] of Object.entries(changes)) {
    const at = head.findIndex((l) => l.startsWith(k + ':'));
    const line = `${k}: ${yaml(v)}`.trimEnd();
    if (at < 0) head.push(line);
    else { let end = at + 1; while (end < head.length && !/^[A-Za-z_][\w-]*:/.test(head[end])) end++; head.splice(at, end - at, line); }
  }
  fs.writeFileSync(file, `---\n${head.join('\n')}\n---\n${m[2]}`);
}
const notesIn = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => readNote(path.join(dir, f))) : [];
const allRuns = (base = path.join(DESK, 'run'), pre = '') => {
  if (!fs.existsSync(base)) return [];
  const out = [];
  for (const d of fs.readdirSync(base).sort()) {
    const p = path.join(base, d);
    if (!fs.existsSync(path.join(p, 'brief.md'))) continue;
    out.push(pre + d, ...allRuns(path.join(p, 'sub'), `${pre}${d}/sub/`));
  }
  return out;
};


// The body of a brief is a fixed list of headings. Each one is a question.
function sections(body) {
  const out = {}; let cur = null;
  for (const line of body.split('\n')) {
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) { cur = h[1]; out[cur] = []; } else if (cur) out[cur].push(line);
  }
  for (const k of Object.keys(out)) out[k] = out[k].join('\n').trim();
  return out;
}
const items = (s) => (s || '').split('\n').map((l) => l.match(/^\s*-\s+(\[( |x|X)\]\s+)?(.*)$/)).filter(Boolean).map((m) => ({ ticked: /x/i.test(m[2] || ''), text: m[3].trim() }));
const filled = (s) => !!(s || '').replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*[->]\s*(\[ \])?\s*$/gm, '').trim();

// ------------------------------------------------------------------ evidence
// Evidence is a place: path, path:line or path:first-last. The tool looks from the
// workspace root, then from the folder of the run. A quotation is words that a program
// finds at the place. A place outside the workspace is taken only with a quotation.
function witness(evidence, quote, dir) {
  if (!evidence) return { ok: null, note: 'none' };
  const bad = (why) => ({ ok: false, note: `evidence is a place (path, path:line or path:first-last), and ${why}` });
  const find = (p) => [path.resolve(ROOT, p), path.resolve(dir, p)].find((f) => fs.existsSync(f));
  const m = String(evidence).match(/^(.+?):L?(\d+)(?:-L?(\d+))?$/);
  let p = evidence, file = find(p), a = 0, b = 0, lined = false;
  if (!file && m) { p = m[1]; file = find(p); a = +m[2]; b = +(m[3] || m[2]); lined = true; }
  if (!file) return bad(/^\w+:\/\//.test(evidence) ? 'a web address is not one' : `no file "${p}" is there`);
  if (!file.startsWith(ROOT + path.sep) && !quote) return { ok: false, note: 'a place outside the workspace needs --quote' };
  if (!isFile(file)) return bad(`"${p}" is a folder`);
  const lines = fs.readFileSync(file, 'utf8').split('\n'); if (lines.at(-1) === '') lines.pop();   // a final new line adds no line
  if (lined && (a < 1 || b > lines.length || a > b)) return { ok: false, note: `lines ${a}-${b} are not in ${p} (${lines.length} lines)` };
  if (!quote) return { ok: true, note: 'the place exists' };
  if ((quote.match(/[\p{L}\p{N}]/gu) || []).length < 3) return { ok: false, note: 'a quotation has 3 or more letters or digits' };
  const flat = (s) => s.replace(/\s+/g, ' ').trim();
  return flat((a ? lines.slice(a - 1, b) : lines).join(' ')).includes(flat(quote)) ? { ok: true, note: 'the words are on the lines' } : { ok: false, note: `the words are not on ${p}${a ? `:${a}${b > a ? '-' + b : ''}` : ''}` };
}

// --------------------------------------------------------------------- scope
// Each file of the workspace with its size and, at 1 MB or less, its hash. open keeps
// the list in work/baseline.json, and prove compares: added, deleted, changed in content.
function snapshot() {
  const files = {};
  const take = (r) => { try {
    const p = path.join(ROOT, r), st = fs.lstatSync(p);        // lstat: a link to nothing is a path too
    if (!st.isDirectory()) files[r] = [st.size, st.isSymbolicLink() ? `to ${fs.readlinkSync(p)}` : st.isFile() && st.size <= 1048576 ? sha(fs.readFileSync(p)) : ''];
  } catch { /* a path that git lists and that is gone */ } };
  const git = spawnSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const walk = (d) => { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) if (!['.git', 'node_modules'].includes(e.name)) e.isDirectory() ? walk(path.join(d, e.name)) : take(path.join(d, e.name)); };
  if (git.status === 0) git.stdout.split('\0').filter(Boolean).forEach(take); else walk('');
  return files;
}

// ------------------------------------------------------------------ commands
const commands = {};

commands.help = () => console.log(`desk.mjs — the tool of the jstack desk (${rel(DESK) || DESK})

  init                                   make the desk: Desk.md, Desk.base, rule/, run/
  open <run> --words "<exact words>" [--words-file f] [--mode loose|strict]
                                         open a run with the person's words, and make the desk if none is there; you then fill the brief
  brief <run>                            the gate: is the brief whole? exit 1 if not
  ask <run> <name> --kind bool|choice|struct|free --question "..." [--choices a,b | --fields a,b] [--blocks none|work|done] [--context "..."] [--text-file f]
  row <run> <name> --kind <kind> --says "..." [--why "..."] [--evidence path | path:line | path:first-last] [--quote "..."] [--reason a.b] [--due prove|<date>] [--test <name>] [--closes <row>]
                                         kinds: ${KINDS_ROW.join(', ')}
  rows <run>                             the rows in order of time: time, kind, name, check, verdict, says
  sync                                   take the person's answers and verdicts from the notes
  prove <run> [--timeout <seconds>]      run the done checks, find each quotation again, write proof.md; exit 1 on a fail or a check that is not run
  show <run> --changed "<100 words or fewer>"   write review.md, the page the person judges from
  cap                                    for the Stop hook: refuse 1 time a reply of more than 3 lines while a run is open
  status [--hook]                        3 lines: what waits on the person, what waits on you. --hook: only when something is new
  lint [run]                             check the type of each note

  A flag takes the next word as its value, or --flag=value. --desk <dir> or JSTACK_DESK names the desk.
  Without it: the Desk/ folder at or above the current folder.`);

commands.init = () => {
  const put = (f, text) => { const p = path.join(DESK, f); if (fs.existsSync(p)) return console.log(`kept   ${rel(p)}`); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); console.log(`made   ${rel(p)}`); };
  const asset = (f) => fs.readFileSync(new URL(`../assets/${f}`, import.meta.url), 'utf8');
  for (const f of ['Desk.md', 'Desk.base', 'README.md', 'AGENTS.md']) put(f, asset(f));
  for (const d of ['run', 'rule', 'inbox']) fs.mkdirSync(path.join(DESK, d), { recursive: true });
};

// The facts of the machine, from commands. An agent reads them and does not guess.
function machine() {
  const sh = (c) => { const r = spawnSync('sh', ['-c', c], { cwd: ROOT, encoding: 'utf8', timeout: 5000 }); return r.status === 0 ? (r.stdout || '').trim().split('\n')[0] : ''; };
  const os = sh('uname -s'); const gnu = (t) => { const v = sh(`${t} --version 2>/dev/null | head -1`); return v.includes('GNU') && !v.includes('BSD') ? 'GNU' : 'BSD'; };       // BSD grep says "GNU compatible"
  const rows = [['system', `${os} ${sh('uname -r')}`, 'uname -s; uname -r'], ['shell', process.env.SHELL || '', '$SHELL'], ['bash', sh('bash -c \'echo $BASH_VERSION\''), 'bash -c \'echo $BASH_VERSION\''],
    ['sed', gnu('sed'), 'sed --version'], ['date', gnu('date'), 'date --version'], ['grep', gnu('grep'), 'grep --version'],
    ['git', sh('git rev-parse --abbrev-ref HEAD 2>/dev/null') ? `branch ${sh('git rev-parse --abbrev-ref HEAD')}, commit ${sh('git rev-parse --short HEAD 2>/dev/null') || 'none'}, ${sh('git status --porcelain | wc -l').trim()} path(s) not committed` : 'not a git folder', 'git rev-parse; git status --porcelain | wc -l']];
  const tools = ['node', 'python3', 'jq', 'rg', 'gh', 'agda', 'lake', 'typst', 'uv'].map((t) => `${t}: ${sh(`command -v ${t}`) ? 'yes' : 'no'}`).join(', ');
  return `\nThe tool wrote this page when the run opened, from the commands in the last column. Read it before the first command of the run.\n\n| Fact | Value | Command |\n|---|---|---|\n${rows.map((r) => `| ${r[0]} | ${r[1]} | \`${r[2]}\` |`).join('\n')}\n| tools on the path | ${tools} | \`command -v\` |\n${os === 'Darwin' ? '\nThis is macOS. Its sed, date and grep are the BSD ones: write `sed -i \'\'`, `date -v`, and no `grep -P`.\n' : ''}${/zsh/.test(process.env.SHELL || '') ? '\nThe shell is zsh. There, a command in a variable does not split: use a function.\n' : ''}`;
}

commands.open = () => {
  const run = pos[0]; const dir = runDir(run);
  if (run.split(/\/sub\/|[ .-]/).some((w) => w.length < 2 || /^\d+$/.test(w))) die(`a run name is short words in lower case, such as "parser bug". Each word has 2 letters or more, and no word is a number: ${run}`);
  if (fs.existsSync(path.join(dir, 'brief.md'))) die(`the run "${run}" is open. A brief is never written twice.`);
  const inbox = opt['words-file'] && path.resolve(opt['words-file']).startsWith(path.join(DESK, 'inbox') + path.sep);
  const said = opt['words-file'] ? fileOf('words-file').replace(inbox ? /^---\n[\s\S]*?\n---\n?/ : /^$/, '').trim() : opt.words;   // an inbox note gives its words, not its properties
  if (!said) die('give the words of the person with --words or --words-file. Copy them and change nothing.');
  const mode = opt.mode || 'strict'; if (!MODES.includes(mode)) die(`mode is one of: ${MODES.join(', ')}`);
  const up = run.lastIndexOf('/sub/');
  if (up > 0 && !fs.existsSync(path.join(runDir(run.slice(0, up)), 'brief.md'))) die(`no run "${run.slice(0, up)}" to hold the sub-run. Open it first.`);
  if (!hasDesk) commands.init();
  const files = snapshot();       // before the first file of the run: the baseline of the scope
  const body = `
## Your words

${said.split('\n').map((l) => '> ' + l).join('\n')}

## My reading

<!-- ${CAP.reading} words or fewer: the goal, and the problem behind it. Write nothing that a file in the workspace can settle. -->

## Done means

<!-- One line for each check. The tool runs "run:" and "see:". Only you tick "you:".
- [ ] run: <a command that exits 0 only when the work is right>
- [ ] see: <path> has "<words>"
- [ ] you: <what you must see with your own eyes> -->

## Not this

<!-- What does not count as an answer, and what the run must not touch. -->

## Stop

<!-- When is checking enough, and what comes back if the work cannot be done. -->

## Start from

<!-- One concrete thing: a file, an earlier run, a worked case. Not a reading list. -->

## Test case

<!-- A known case that the result must agree with. -->

## Owns

<!-- The paths that this run can write, one for each line, from the workspace root. The folder of the run is always one of them. -->
`;
  const from = inbox ? `[[${rel(path.resolve(opt['words-file'])).replace(/\.md$/, '')}]]` : '';
  writeNote(path.join(dir, 'brief.md'), { type: 'Brief', status: 'open', mode, from, created: now(), written_by: by(), written_at: now() }, body, true);
  writeNote(path.join(dir, 'work', 'machine.md'), { type: 'Machine', at: now(), written_by: 'desk' }, machine());
  fs.writeFileSync(path.join(dir, 'work', 'baseline.json'), JSON.stringify({ at: now(), files }));
  console.log(`made   ${rel(path.join(dir, 'brief.md'))}\nnext   fill "My reading" and the sections that the mode needs (${NEEDS[mode].slice(2).join(', ') || 'none'}), then: desk.mjs brief "${run}"`);
};

const SIGN = String.raw`(?:[-*+]|\d+[.)])`;       // a check can stand under each list sign
// "command => words": the tool cuts at the last arrow only when the part after it is whole.
function cut(text) {
  const i = text.lastIndexOf(' => '), tail = i < 0 ? '' : text.slice(i + 4).trim();
  let depth = 0; for (const ch of tail) { if ('([{'.includes(ch)) depth++; if (')]}'.includes(ch) && --depth < 0) break; }
  const even = (mark) => (tail.split(mark).length - 1) % 2 === 0;       // even counts of quotation marks, and no unmatched bracket
  return tail && depth === 0 && even('"') && even("'") && even('`') ? [text.slice(0, i).trim(), tail] : [text, ''];
}
function briefState(run) {
  const dir = needRun(run); const note = readNote(path.join(dir, 'brief.md')); const sec = sections(note.body);
  const mode = MODES.includes(note.props.mode) ? note.props.mode : 'strict';
  const miss = [];
  for (const s of NEEDS[mode]) if (!filled(sec[s])) miss.push(`"${s}" is empty`);
  const reading = (sec['My reading'] || '').replace(/<!--[\s\S]*?-->/g, '');
  if (words(reading) > CAP.reading) miss.push(`"My reading" has ${words(reading)} words. The cap is ${CAP.reading}.`);
  const checks = [];       // "Done means" holds checks and nothing else
  for (const line of (sec['Done means'] || '').replace(/<!--[\s\S]*?-->/g, '').split('\n').filter((l) => l.trim())) {
    const m = line.match(new RegExp(`^\\s*${SIGN}\\s+(?:\\[([ xX])\\]\\s+)?(run|see|you):\\s*(.+?)\\s*$`));
    if (m) checks.push({ kind: m[2], text: m[3], ticked: /x/i.test(m[1] || '') });
    else miss.push(`"Done means" holds checks and nothing else: "${line.trim()}". A check is a list line that starts with run:, see: or you:`);
  }
  for (const c of checks) {       // a check that cannot fail is no check
    const see = c.kind === 'see' && c.text.match(/^(.+?)\s+has\s+"/);
    if ((c.kind === 'run' && ['true', ':', 'exit 0'].includes(cut(c.text)[0].trim())) || (see && path.resolve(ROOT, see[1]) === note.file)) miss.push(`a check that cannot fail: "${c.kind}: ${c.text}"`);
  }
  const count = {};
  for (const h of note.body.matchAll(/^##\s+(.+?)\s*$/gm)) if ((count[h[1]] = (count[h[1]] || 0) + 1) === 2) miss.push(`2 headings "${h[1]}". The tool reads only the last one.`);
  if (mode === 'strict' && filled(sec['Done means']) && !checks.some((c) => c.kind === 'run' || c.kind === 'see')) miss.push('a strict run has 1 or more checks that a program can run (run: or see:)');
  for (const h of Object.keys(sec)) if (!SECTIONS.includes(h)) miss.push(`"${h}" is not a heading of a brief`);
  return { dir, note, sec, mode, miss, checks };
}
const openAsks = (dir) => notesIn(path.join(dir, 'ask')).filter((a) => a.props.status !== 'settled');

commands.brief = () => {
  const b = briefState(pos[0]);
  const waits = openAsks(b.dir).filter((a) => a.props.blocks === 'work' && !a.props.answer);
  for (const m of b.miss) console.log('miss   ' + m);
  for (const a of waits) console.log(`waits  ${rel(a.file)} blocks the work: ${a.props.question}`);
  if (b.miss.length || waits.length) { console.log(`the brief of "${pos[0]}" is not whole. Do not start the work.`); process.exit(1); }
  console.log(`ok     the brief of "${pos[0]}" is whole (${b.mode}; ${b.checks.length} checks).`);
};

commands.ask = () => {
  const [run, name] = pos; const dir = needRun(run); checkName(name);
  const file = path.join(dir, 'ask', name + '.md');
  if (fs.existsSync(file)) die(`the ask "${name}" exists. An ask is not written twice.`);
  const kind = opt.kind; if (!KINDS_ASK.includes(kind)) die(`kind is one of: ${KINDS_ASK.join(', ')}. Use the first one that fits.`);
  const q = opt.question; if (!q) die('give --question');
  if (words(q) > CAP.question) die(`the question has ${words(q)} words. The cap is ${CAP.question}.`);
  const hint = `${q} ${opt.context || ''}`.match(/\b(default|suggest|recommend|my pick)/i);
  if (hint) die(`an ask gives no default and no pick, and its words hold "${hint[1]}". The person answers.`);
  const list = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
  const choices = list(opt.choices), fields = list(opt.fields);
  if (kind === 'choice' && choices.length < 2) die('a choice needs 2 or more --choices');
  if (kind !== 'choice' && choices.length) die('only a choice has --choices. A struct names its fields with --fields.');
  if (kind === 'struct' ? fields.length < 2 : fields.length) die(kind === 'struct' ? 'a struct needs 2 or more --fields' : 'only a struct has --fields');
  const blocks = opt.blocks || 'none'; if (!BLOCKS.includes(blocks)) die(`blocks is one of: ${BLOCKS.join(', ')}`);
  if (opt.context && words(opt.context) > CAP.context) die(`the context has ${words(opt.context)} words. The cap is ${CAP.context}.`);
  const text = opt['text-file'] ? '\n## The exact text\n\n' + fileOf('text-file').trim().split('\n').map((l) => '> ' + l).join('\n') + '\n' : '';
  const how = { bool: 'Write yes or no in `answer`.', choice: `Write one of these in \`answer\`: ${choices.join(', ')}.`, struct: `Write one word for each field in \`answer\`, in this order: ${fields.join(', ')}.`, free: 'Write your answer in `answer`.' }[kind];
  writeNote(file, { type: 'Ask', kind, question: q, choices, ...(kind === 'struct' ? { fields } : {}), blocks, answer: '', status: 'open', asked_at: now(), written_by: by() }, `\n${opt.context ? opt.context + '\n\n' : ''}${how}\n${text}`, true);
  console.log(`made   ${rel(file)}${blocks !== 'none' ? `   (blocks: ${blocks})` : ''}`);
};

commands.row = () => {
  const [run, name] = pos; const dir = needRun(run); checkName(name);
  const file = path.join(dir, 'row', name + '.md');
  if (fs.existsSync(file)) die(`the row "${name}" exists. A row is never changed: write a new row with --closes ${name}.`);
  const kind = opt.kind; if (!KINDS_ROW.includes(kind)) die(`kind is one of: ${KINDS_ROW.join(', ')}`);
  const says = opt.says; if (!says) die('give --says');
  for (const k of ['says', 'why']) if (opt[k] && words(opt[k]) > CAP[k]) die(`--${k} has ${words(opt[k])} words. The cap is ${CAP[k]}.`);
  const rows = notesIn(path.join(dir, 'row'));
  const flat = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
  const denied = allRuns().flatMap((r) => notesIn(path.join(runDir(r), 'row'))).find((r) => flat(r.props.verdict) === 'deny' && flat(r.props.says) === flat(says));
  if (denied) die(`the person denied these words in ${rel(denied.file)}. A denied statement does not come back.`);
  if (kind === 'claim' && !opt.evidence) die('a claim names its place: --evidence path:line. A statement with no place is a decision, and it is sorted first for the person.');
  const w = witness(opt.evidence, opt.quote, dir);
  if (w.ok === false) die(`${w.note}. Open the file and copy the words.`);
  if (opt.quote && w.ok !== true) die('a quotation needs a place: --evidence path:line');
  const props = { type: 'Row', kind, says, why: opt.why || '', evidence: opt.evidence || '', quote: opt.quote || '' };
  if (kind === 'dead end') {
    if (!opt.reason) die('a dead end names its reason: --reason short.words. Use the same words when the same reason returns.');
    const same = rows.filter((r) => r.props.kind === 'dead end' && r.props.reason === opt.reason).sort((x, y) => String(x.props.at).localeCompare(String(y.props.at)));
    if (same.length >= 3 && !rows.some((r) => r.props.kind === 'decision' && r.props.reason === opt.reason && String(r.props.at) >= String(same[2].props.at))) die(`the reason "${opt.reason}" stopped 3 attempts. State the obstacle first, in a row of kind decision with --reason ${opt.reason}. Then change the object.`);
  }
  if (opt.reason && ['dead end', 'decision'].includes(kind)) props.reason = checkName(opt.reason);
  if (opt.due && opt.due !== 'prove' && !isDay(opt.due)) die(`--due is prove or a date that exists, such as 2027-01-31: ${opt.due}`);
  if (kind === 'debt') { if (!opt.due) die('a debt has a due point: --due prove, or a date.'); props.due = opt.due; props.status = 'open'; }
  if (kind === 'concern') props.status = 'open';
  if (kind === 'attack') {
    if (!opt.test) die('an attack names its test: --test <name>. A pass with no new test does not run.');
    if (rows.some((r) => r.props.kind === 'attack' && r.props.test === opt.test)) die(`the test "${opt.test}" ran before in this run. Bring a new test or stop.`);
    props.test = checkName(opt.test);
  }
  if (opt.closes) {
    const t = path.join(dir, 'row', checkName(opt.closes) + '.md'); if (!fs.existsSync(t)) die(`no row "${opt.closes}" to close`);
    props.closes = opt.closes;
  }
  Object.assign(props, { check: w.ok === true ? 'pass' : 'none', verdict: '', note: '', at: now(), written_by: by() });
  writeNote(file, props, '', true);
  if (opt.closes) setProps(path.join(dir, 'row', opt.closes + '.md'), { status: 'closed', closed_by: name });
  console.log(`made   ${rel(file)}   (${w.note})`);
  if (kind === 'dead end') {
    const same = rows.filter((r) => r.props.kind === 'dead end' && r.props.reason === props.reason).length + 1;
    if (same >= 3) console.log(`stuck  the reason "${props.reason}" stopped ${same} attempts. Do not try attempt ${same + 1}. Use the stuck skill: state the obstacle, then change the object.`);
  }
};

commands.rows = () => {       // the rows of a run in order of their time: the time of a file is not the time of its row
  const rows = notesIn(path.join(needRun(pos[0]), 'row')).sort((x, y) => String(x.props.at).localeCompare(String(y.props.at)));
  for (const r of rows) console.log([r.props.at, r.props.kind, path.basename(r.file, '.md'), r.props.check || '-', r.props.verdict || '-', r.props.says].join('  '));
};

// What the person wrote and sync did not take yet. In a note from before the fields
// answer_taken and verdict_taken, a settled ask and a judged row count as taken.
const low = (s) => String(s ?? '').trim().toLowerCase();
const answerOf = (a) => { const is = String(a.props.answer ?? '').trim(); return { is, was: a.props.answer_taken ?? (a.props.status === 'settled' ? is : '') }; };
const verdictOf = (r) => { const is = low(r.props.verdict), note = String(r.props.note ?? '').trim(); return { is, was: r.props.verdict_taken ?? (r.props.judged_at ? is : ''), note, noteNew: !!note && note !== String(r.props.note_taken ?? '') }; };
// An answer and an accepted lesson hold from then on: each is a note in rule/, with its source as a path from the desk.
function writeRule(note, run, base, text) {       // a rule of this name from another note stays: the new rule is named by its run and its name
  const from = path.relative(DESK, note), at = (n) => path.join(DESK, 'rule', n + '.md');
  const mine = (n) => { const f = fs.existsSync(at(n)) && String(readNote(at(n)).props.from); return !f || f === from || f.includes(`/${from.replace(/\.md$/, '')}|`); };
  const name = mine(base) ? base : `${run.replace(/[^a-z0-9]+/g, '.')}.${base}`, file = at(name);
  writeNote(file, { type: 'Rule', name, rule: text, from: path.relative(DESK, note), enforced_by: 'prose', at: now(), written_by: 'desk' }, '');
  console.log(`rule   ${name}`);
}

commands.sync = () => {
  let n = 0;
  for (const run of allRuns()) {
    const dir = runDir(run);
    for (const a of notesIn(path.join(dir, 'ask'))) {
      const { is, was } = answerOf(a); const name = path.basename(a.file, '.md');
      if (is && a.props.answer_taken === undefined && a.props.status === 'settled') setProps(a.file, { answer_taken: is });
      if (!is || is === was) continue;
      const ch = Array.isArray(a.props.choices) ? a.props.choices : [];
      // a typed answer, a typed answer with more words after it, or words alone: each one settles the ask
      const lead = a.props.kind === 'bool' ? /^(yes|no|true|false)\b[\s,.;:-]*(.*)$/i.exec(is) : null;
      const typed = a.props.kind === 'bool' ? !!lead : a.props.kind === 'choice' ? ch.map(low).includes(low(is)) : true;
      setProps(a.file, { status: 'settled', settled_at: now(), answer_taken: is });
      if (!typed) console.log(`words  ${run} / ${name}: ${is}${was ? ` (was ${was})` : ''}\n       not ${a.props.kind === 'bool' ? 'yes or no' : `one of ${ch.join(', ')}`}: the person answered in words. Act on the words.`);
      else console.log(`answer ${run} / ${name}: ${lead ? low(lead[1]) : is}${was ? ` (was ${was})` : ''}${lead && lead[2] ? `\n       and these words: ${lead[2]}` : ''}`);
      n++;
      writeRule(a.file, run, name, `${a.props.question} ${is}`);
    }
    for (const r of notesIn(path.join(dir, 'row'))) {
      const { is: v, was, note, noteNew } = verdictOf(r); const name = path.basename(r.file, '.md');
      if (!v) continue;
      if (r.props.verdict_taken === undefined && r.props.judged_at) setProps(r.file, { verdict_taken: v });
      if (v === was) {
        if (noteNew) { setProps(r.file, { note_taken: note }); console.log(`note   ${run} / ${name} (${v}): ${note}`); n++; }
        continue;
      }
      if (!['accept', 'deny'].includes(v)) { console.log(`bad    ${rel(r.file)}: a verdict is accept or deny, and it is "${r.props.verdict}"`); continue; }
      setProps(r.file, { judged_at: now(), verdict_taken: v, ...(note ? { note_taken: note } : {}) });
      console.log(`${was ? `${v} (was ${was})` : v.padEnd(6)} ${run} / ${name}: ${r.props.says}${note ? `\n       note: ${note}` : v === 'deny' ? '\n       no note: the person gave no reason. Do not guess one. Ask, or wait for the note.' : ''}`); n++;
      if (r.props.kind === 'lesson' && v === 'accept') writeRule(r.file, run, name, r.props.says);
      if (r.props.kind === 'lesson' && v === 'deny' && was === 'accept') {
        for (const f of notesIn(path.join(DESK, 'rule'))) if (f.props.from === path.relative(DESK, r.file)) { fs.unlinkSync(f.file); console.log(`rule   the rule ${path.basename(f.file, '.md')} goes: the person denied its lesson`); }
      }
      const t = /^[a-z0-9.-]+$/.test(r.props.closes || '') && path.join(dir, 'row', r.props.closes + '.md');
      if (t && fs.existsSync(t) && (v === 'deny') === (readNote(t).props.status === 'closed')) {       // a denied row closes nothing
        setProps(t, v === 'deny' ? { status: 'open', closed_by: '' } : { status: 'closed', closed_by: name });
        if (v === 'deny' && ['proved', 'done'].includes(readNote(path.join(dir, 'brief.md')).props.status)) setProps(path.join(dir, 'brief.md'), { status: 'open', proved_at: '' });
        console.log(`${v === 'deny' ? 'opened' : 'closed'} ${run} / ${r.props.closes}: the row that closed it is ${v === 'deny' ? 'denied. Run prove again.' : 'accepted.'}`);
      }
    }
    const judged = notesIn(path.join(dir, 'row')).filter((r) => ['claim', 'decision', 'lesson'].includes(r.props.kind)).every((r) => ['accept', 'deny'].includes(low(r.props.verdict)));
    if (readNote(path.join(dir, 'brief.md')).props.status === 'proved' && !openAsks(dir).length && judged) {
      setProps(path.join(dir, 'brief.md'), { status: 'done', done_at: now() });
      console.log(`done   ${run}: it is proved, no ask is open, and each statement has a verdict`);
    }
  }
  console.log(n ? `${n} new from the person. Act on each one before other work.` : 'nothing new from the person.');
};

commands.prove = () => {
  const secs = Number(opt.timeout ?? 300); if (!(secs > 0)) die(`--timeout is a number of seconds, more than 0: ${opt.timeout}`);
  const run = pos[0]; const b = briefState(run); const out = []; let fail = 0;
  const add = (what, result, note, words) => { out.push({ what, result, note, words }); if (result === 'fail') fail++; };   // words: of an agent, for the terminal and not for the page
  for (const m of b.miss) add('brief', 'fail', m);
  const marks = [];
  for (const c of b.checks) {
    let pass = null, note = '';
    if (c.kind === 'run') {
      const m = [0, ...cut(c.text)];
      const r = spawnSync('sh', ['-c', m[1]], { cwd: ROOT, encoding: 'utf8', timeout: secs * 1000, maxBuffer: 64 * 1024 * 1024 });
      const text = (r.stdout || '') + (r.stderr || '');
      pass = r.status === 0 && (!m[2] || text.includes(m[2].replace(/^"|"$/g, '')));
      if (r.error) { add(`run: ${c.text}`, 'not run', r.error.code === 'ETIMEDOUT' ? `it did not end in ${secs} s` : r.error.code === 'ENOBUFS' ? 'it printed more than 64 MB' : String(r.error.message)); continue; }   // a check that did not end is not run, and its box stays
      note = `exit ${r.status}${m[2] ? pass ? ', the output has the words' : ', the output does not have the words' : ''}; last line: ${text.trim().split('\n').pop().slice(0, 100)}`;
    } else if (c.kind === 'see') {
      const m = c.text.match(/^(.+?)\s+has\s+"(.+)"$/);
      if (!m) { pass = false; note = 'write: see: <path> has "<words>"'; }
      else { const f = path.resolve(ROOT, m[1]); pass = isFile(f) && fs.readFileSync(f, 'utf8').includes(m[2]); note = pass ? 'the words are in the file' : isFile(f) ? 'the words are not in the file' : 'no such file'; }
    } else continue;
    add(`${c.kind}: ${c.text}`, pass ? 'pass' : 'fail', note);
    marks.push([c, pass]);
  }
  // The brief is read again at the moment of the write. Only the boxes of the run: and see: lines change,
  // so a tick or a correction that the person wrote while a check ran stays.
  let body = fs.readFileSync(b.note.file, 'utf8');
  for (const [c, pass] of marks) body = body.replace(new RegExp(`^(\\s*${SIGN}\\s+)\\[[ xX]\\](\\s+${c.kind}:\\s*${c.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\s*$`, 'm'), `$1[${pass ? 'x' : ' '}]$2`);
  fs.writeFileSync(b.note.file, body);
  const late = briefState(run);
  for (const c of late.checks.filter((x) => x.kind === 'you')) add(`you: ${c.text}`, c.ticked ? 'pass' : 'waits', c.ticked ? 'the person ticked it' : 'only the person can tick this');
  const rows = notesIn(path.join(b.dir, 'row'));
  for (const r of rows) {
    if (!r.props.evidence || String(r.props.verdict).toLowerCase() === 'deny' || r.props.status === 'closed') continue;
    const w = witness(r.props.evidence, r.props.quote, b.dir);
    const res = w.ok === true ? 'pass' : 'fail';
    if (r.props.check !== res) setProps(r.file, { check: res });
    if (res === 'fail') add(`row ${path.basename(r.file, '.md')}`, 'fail', `${w.note}. The evidence is stale or wrong.`);
  }
  for (const r of rows.filter((x) => x.props.kind === 'debt' && x.props.status !== 'closed')) {
    if (r.props.due === 'prove' || (isDay(String(r.props.due).slice(0, 10)) && String(r.props.due).slice(0, 10) <= today())) add(`debt ${path.basename(r.file, '.md')}`, 'fail', 'due and open', r.props.says);
  }
  const concerns = rows.filter((x) => x.props.kind === 'concern' && x.props.status !== 'closed');
  for (const r of concerns) add(`concern ${path.basename(r.file, '.md')}`, 'open', 'a concern of the run', r.props.says);
  for (const a of openAsks(b.dir).filter((x) => x.props.blocks !== 'none')) add(`ask ${path.basename(a.file, '.md')}`, 'waits', `blocks ${a.props.blocks}`, a.props.question);
  const real = (p) => { try { return fs.realpathSync(p); } catch { return p; } };
  // A line of "Owns" is a path from the workspace root: src, ./src, a full path, or a path with a note after ": ".
  const owns = items(late.sec['Owns']).map((i) => i.text.replace(/`/g, '').split(': ')[0].trim()).map((o) => (path.isAbsolute(o) ? path.relative(real(ROOT), real(o)) : path.normalize(o)).replace(/\/$/, ''));
  const base = path.join(b.dir, 'work', 'baseline.json');
  if (owns.length && !isFile(base)) add('scope', 'warn', 'no baseline: the scope is not checked');
  else if (owns.length) {
    const was = JSON.parse(fs.readFileSync(base, 'utf8')).files, is = snapshot(), stray = [], notes = [];
    for (const r of new Set([...Object.keys(was), ...Object.keys(is)])) {
      const how = !was[r] ? 'added' : !is[r] ? 'deleted' : was[r][0] !== is[r][0] || was[r][1] !== is[r][1] ? 'changed' : '';
      if (!how || r.startsWith(rel(b.dir) + path.sep) || owns.some((o) => r === o || r.startsWith(o + '/'))) continue;       // the folder of the run is always in "Owns"
      (r.startsWith(rel(DESK) + path.sep) ? notes : stray).push(`${r} (${how})`);
    }
    if (stray.length) add('scope', 'warn', `${stray.length} path(s) outside "Owns" changed since the run opened: ${stray.sort().slice(0, 10).join(', ')}${stray.length > 10 ? `, and ${stray.length - 10} more` : ''}. The run or some other work wrote them.`);
    if (notes.length) add('desk', 'warn', `${notes.length} note(s) of the desk outside the run changed since the run opened. sync, another run or a hand wrote them.`);
  }
  const waits = out.filter((o) => o.result === 'waits').length;
  const passed = out.filter((o) => o.result === 'pass').length;
  const notRun = out.filter((o) => o.result === 'not run').length;
  const status = fail || notRun ? 'open' : waits ? 'waiting' : passed ? 'proved' : 'unchecked';
  if (late.note.props.status !== 'dropped') setProps(b.note.file, { status, proved_at: status === 'proved' ? now() : '' });   // a run that the person dropped stays dropped
  const cell = (s) => String(s).replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\n/g, ' ');       // a backslash first, then a pipe
  const table = out.map((o) => `| ${o.result} | ${cell(o.what)} | ${cell(o.note)} |`).join('\n');
  writeNote(path.join(b.dir, 'proof.md'), { type: 'Proof', result: status, fails: String(fail), brief: sha(late.note.body), at: now(), written_by: 'desk' },
    `\nThe tool wrote this page. Do not change it: run \`prove\` again.\n\n| Result | Check | What the tool saw |\n|---|---|---|\n${table || '| none | no checks | a loose run with no checks proves nothing |'}\n\n${concerns.length ? `${concerns.length} concern(s) are open. A claim of this run carries them.\n` : ''}`);
  for (const o of out) console.log(`${o.result.padEnd(6)} ${o.what}${o.result === 'pass' ? '' : '   ' + o.note + (o.words ? ': ' + o.words : '')}`);
  console.log(`${status}: ${out.filter((o) => o.result === 'pass').length} pass, ${fail} fail, ${notRun ? `${notRun} not run, ` : ''}${waits} wait on the person, ${concerns.length} concern(s) open. See ${rel(path.join(b.dir, 'proof.md'))}`);
  process.exit(fail || notRun ? 1 : 0);
};

commands.show = () => {
  const run = pos[0]; const b = briefState(run);
  const changed = opt.changed; if (!changed) die(`give --changed: what changed for the person, in ${CAP.changed} words or fewer`);
  if (words(changed) > CAP.changed) die(`--changed has ${words(changed)} words. The cap is ${CAP.changed}.`);
  const proofFile = path.join(b.dir, 'proof.md');
  if (b.mode === 'strict' && !fs.existsSync(proofFile)) die('a strict run shows its proof. Run prove first.');
  const proof = fs.existsSync(proofFile) ? readNote(proofFile) : null;
  const rows = notesIn(path.join(b.dir, 'row'));
  const newer = proof && rows.find((r) => r.props.at && String(r.props.at) > String(proof.props.at));       // the time of a row is its at, not the time of its file
  const stale = !proof ? '' : newer ? `the row ${path.basename(newer.file, '.md')} is later than the proof` : proof.props.brief && proof.props.brief !== sha(b.note.body) ? 'the brief changed after the proof' : '';
  if (stale && b.mode === 'strict') die(`the proof is stale: ${stale}. Run prove again.`);
  const name = (r) => `[[${rel(r.file).replace(/\.md$/, '')}|${path.basename(r.file, '.md')}]]`;
  const openC = rows.filter((r) => ['concern', 'debt'].includes(r.props.kind) && r.props.status !== 'closed');
  const asks = openAsks(b.dir);
  const yous = b.checks.filter((c) => c.kind === 'you' && !c.ticked);
  const judge = rows.filter((r) => !r.props.verdict && ['claim', 'decision', 'lesson'].includes(r.props.kind));
  const body = `
The tool wrote this page from the notes of the run. To change it, change the notes and run \`show\` again.

## What changed

${changed}

## What is not settled

${openC.length ? openC.map((r) => `- ${r.props.kind}: ${r.props.says} (${name(r)}${r.props.due ? ', due ' + r.props.due : ''})`).join('\n') : 'No concern and no debt is open.'}

## What the checks say

${proof ? `${proof.props.result}, with ${proof.props.fails} fail(s), at ${proof.props.at}${stale ? `. The proof is stale: ${stale}. Run \`prove\` again` : ''}. See [[${rel(proofFile).replace(/\.md$/, '')}|proof]].` : 'No proof. This is a loose run, and nothing in it is checked.'}

## What waits on you

${[...asks.map((a) => `- answer: ${a.props.question} ([[${rel(a.file).replace(/\.md$/, '')}|${path.basename(a.file, '.md')}]])`), ...yous.map((c) => `- tick in the [[${rel(b.note.file).replace(/\.md$/, '')}|brief]]: ${c.text}`)].join('\n') || 'Nothing waits on you but the verdicts below.'}

## What you judge

${judge.length} statement(s) have no verdict. Write \`accept\` or \`deny\` in the last cell. A denied statement does not come back.

\`\`\`base
filters:
  and:
    - 'type == "Row"'
    - 'file.path.contains(${JSON.stringify('run/' + run + '/row/')})'
views:
  - type: 'table'
    name: 'To judge'
    filters:
      and:
        - 'verdict.isEmpty()'
    groupBy:
      property: 'check'
      direction: 'ASC'
    order:
      - 'says'
      - 'verdict'
      - 'note'
      - 'evidence'
      - 'quote'
      - 'why'
      - 'kind'
  - type: 'table'
    name: 'All rows, in order of time'
    order:
      - 'at'
      - 'kind'
      - 'says'
      - 'check'
      - 'verdict'
    sort:
      - property: 'at'
        direction: 'ASC'
\`\`\`
`;
  writeNote(path.join(b.dir, 'review.md'), { type: 'Review', at: now(), written_by: 'desk' }, body);
  console.log(`made   ${rel(path.join(b.dir, 'review.md'))}\nreply  in 3 lines or fewer, and point at this page. Do not copy it into the chat.`);
};

commands.status = () => {

  let answered = 0, waiting = 0, verdicts = 0, tojudge = 0; const open = [], subs = [];
  for (const run of allRuns()) {
    const dir = runDir(run); const st = readNote(path.join(dir, 'brief.md')).props.status; const isSub = run.includes('/sub/');
    if (!['done', 'dropped'].includes(st)) (isSub ? subs : open).push(`${run} (${st})`);
    for (const a of notesIn(path.join(dir, 'ask'))) { const x = answerOf(a); if (x.is && x.is !== x.was) answered++; else if (a.props.status !== 'settled') waiting++; }
    for (const r of notesIn(path.join(dir, 'row'))) { const x = verdictOf(r); if (x.is && (x.is !== x.was || x.noteNew)) verdicts++; else if (!x.is && !isSub && ['claim', 'decision', 'lesson'].includes(r.props.kind)) tojudge++; }
  }
  const taken = allRuns().map((r) => readNote(path.join(runDir(r), 'brief.md')).props.from).join(' ');
  const inbox = fs.existsSync(path.join(DESK, 'inbox')) ? fs.readdirSync(path.join(DESK, 'inbox')).filter((f) => f.endsWith('.md') && !taken.includes(`inbox/${f.replace(/\.md$/, '')}]]`)) : [];
  if (opt.hook && !answered && !verdicts && !inbox.length) return;       // the hook prints only what is new for the agent
  if (inbox.length) console.log(`inbox  ${inbox.length} note(s) of the person have no run: ${inbox.slice(0, 3).join(', ')}. Open a run for each with --words-file.`);
  console.log(`desk   ${open.length} open run(s): ${open.slice(0, 4).join(', ') || 'none'}${subs.length ? `; ${subs.length} sub-run(s) open below them` : ''}`);
  console.log(`you    ${answered} answer(s) and ${verdicts} verdict(s) from the person are not taken yet${answered + verdicts ? ': run sync before other work' : ''}`);
  console.log(`person ${waiting} ask(s) and ${tojudge} statement(s) wait on the person, in ${rel(path.join(DESK, 'Desk.md'))}`);
};

// The cap on a reply, for the Stop hook. While a run is open, a reply of more than 3 lines is refused 1 time:
// exit 2 gives the words on stderr back to the agent. It never blocks 2 times, and never on input that it cannot read.
commands.cap = () => {
  let input = {};
  try { input = JSON.parse(fs.readFileSync(0, 'utf8')); } catch { process.exit(0); }
  if (input.stop_hook_active) process.exit(0);
  const open = allRuns().filter((r) => !r.includes('/sub/') && !['done', 'dropped'].includes(readNote(path.join(runDir(r), 'brief.md')).props.status));
  if (!open.length) process.exit(0);
  let text = typeof input.last_assistant_message === 'string' ? input.last_assistant_message : '';
  if (!text && input.transcript_path && isFile(input.transcript_path)) {
    for (const line of fs.readFileSync(input.transcript_path, 'utf8').split('\n')) {
      let d; try { d = JSON.parse(line); } catch { continue; }
      if (d.type === 'user' && typeof d.message?.content === 'string') text = '';
      const parts = d.type === 'assistant' && Array.isArray(d.message?.content) ? d.message.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n') : '';
      if (parts.trim()) text = parts;
    }
  }
  const lines = text.split('\n').filter((l) => l.trim()).length;
  if (lines <= 3) process.exit(0);
  console.error(`The reply has ${lines} lines, and the run "${open[0]}" is open. Reply in 3 lines or fewer: what changed for the person, what waits on them, and the page to open. Put the rest on the desk (desk.mjs show).`);
  process.exit(2);
};

commands.lint = () => {
  const runs = pos[0] ? [pos[0]] : allRuns(); let bad = 0;
  const err = (f, m) => { bad++; console.log(`error  ${rel(f)}: ${m}`); };
  const need = { Ask: ['kind', 'question', 'blocks', 'status'], Row: ['kind', 'says', 'at'] };   // no note names its run: the folder is the address
  for (const run of runs) {
    const dir = needRun(run);
    for (const m of briefState(run).miss) err(path.join(dir, 'brief.md'), m);
    const bp = readNote(path.join(dir, 'brief.md')).props;
    if (bp.type !== 'Brief') err(path.join(dir, 'brief.md'), `the type is "${bp.type}", and a brief has the type Brief`);
    for (const k of ['status', 'mode', 'created']) if (!bp[k]) err(path.join(dir, 'brief.md'), `no ${k}`);
    for (const [folder, type] of [['ask', 'Ask'], ['row', 'Row']]) for (const n of notesIn(path.join(dir, folder))) {
      if (n.props.type !== type) err(n.file, `the folder is ${folder}/, and the type is "${n.props.type}"`);
      for (const k of need[type]) if (!n.props[k]) err(n.file, `no ${k}`);
      if (type === 'Ask' && !KINDS_ASK.includes(n.props.kind)) err(n.file, `kind "${n.props.kind}"`);
      for (const k of ['default', 'pick', 'recommend', 'suggest']) if (type === 'Ask' && k in n.props) err(n.file, `an ask has no default: the property ${k}`);
      if (type === 'Row' && !KINDS_ROW.includes(n.props.kind)) err(n.file, `kind "${n.props.kind}"`);
      if (type === 'Row' && ['debt', 'concern'].includes(n.props.kind) && !n.props.status) err(n.file, `a ${n.props.kind} has a status, and this one has none. It counts as open.`);
      if (type === 'Row' && words(n.props.says) > CAP.says) err(n.file, `says has ${words(n.props.says)} words`);
      if (type === 'Row' && n.props.verdict && !['accept', 'deny'].includes(String(n.props.verdict).toLowerCase())) err(n.file, `verdict "${n.props.verdict}"`);
    }
    for (const e of fs.readdirSync(dir)) if (!['brief.md', 'proof.md', 'review.md', 'resume.md', 'ask', 'row', 'sub', 'work'].includes(e) && !e.startsWith('.')) err(path.join(dir, e), 'not a name of the run layout (brief.md, ask/, row/, proof.md, review.md, resume.md, sub/, work/)');
  }
  console.log(`${runs.length} run(s), ${bad} error(s)`); process.exit(bad ? 1 : 0);
};

if (!hasDesk && !['help', 'init', 'open'].includes(cmd)) { if ((cmd === 'status' && opt.hook) || cmd === 'cap') process.exit(0); die(`no desk at or above ${path.dirname(DESK)}. Run init, or open a run.`); }
commands[cmd]();
