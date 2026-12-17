#!/usr/bin/env node
// compose.mjs — check that the workflows of references/workflows.json typecheck against references/signature.json.
//
// A skill is an arrow with named, typed wires: dom -> cod. A workflow is an expression over arrows:
// a name, {seq: [...]}, {par: [...]}, {map: e, over: [...]}, {fold: e, state: [...], over: [...]}.
// A step takes the wires of its dom out of the bundle and puts the wires of its cod in. A wire in
// `reads` must be there, and the step leaves it as it is. `par` runs branches that share no written
// wire. `map` runs a step on each item of its Dtry<T> wires, and it cannot change a wire that it
// does not iterate, because runs at one time cannot share a writer. `fold` runs a step on each item
// in order and carries its state wires from one item to the next.
//
// The same check is in the tool of the owner's `research` plugin. This copy lets jstack stand alone.
//
// Usage: node compose.mjs [<signature.json> <workflows.json>]      Exit 1 when a workflow does not fit.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const unwrap = (t) => { const m = t.match(/^(Dtry|List)<(.+)>$/); return m ? m[2] : null; };
const describe = (w) => '{' + Object.entries(w).map(([k, v]) => `${k}: ${v}`).join(', ') + '}';

function writes(expr, wire, sig, flows) {
  if (typeof expr === 'string') {
    if (flows[expr]) return writes(flows[expr].expr, wire, sig, flows);
    const s = sig.skills[expr]; return !!(s && wire in s.cod);
  }
  return (expr.seq || expr.par || [expr.map || expr.fold]).some((e) => writes(e, wire, sig, flows));
}

function typeOfExpr(expr, wires, sig, flows, where) {
  if (typeof expr === 'string') {
    if (flows[expr]) return typeOfExpr(flows[expr].expr, wires, sig, flows, where + '/' + expr);
    const s = sig.skills[expr];
    if (!s) throw new Error(`${where}: no arrow or workflow "${expr}"`);
    const next = { ...wires };
    for (const [name, type] of Object.entries(s.reads || {})) {
      if (wires[name] !== type) throw new Error(`${where}: "${expr}" reads ${name}: ${type}, and the bundle has ${describe(wires)}`);
    }
    for (const [name, type] of Object.entries(s.dom || {})) {
      if (!(name in next)) throw new Error(`${where}: "${expr}" needs the wire ${name}: ${type}, and the bundle has ${describe(wires)}`);
      if (next[name] !== type) throw new Error(`${where}: "${expr}" needs ${name}: ${type}, but the wire is ${name}: ${next[name]}`);
      delete next[name];
    }
    return { ...next, ...s.cod };
  }
  if (expr.seq) return expr.seq.reduce((w, e, i) => typeOfExpr(e, w, sig, flows, `${where}[${i}]`), wires);
  if (expr.par) {
    // Each branch sees the whole bundle. A wire that a branch takes or changes belongs to that branch.
    const rest = { ...wires }; const made = {}; const owner = {};
    for (const [i, e] of expr.par.entries()) {
      const out = typeOfExpr(e, wires, sig, flows, `${where}|${i}`);
      const own = (k) => { if (k in owner && owner[k] !== i) throw new Error(`${where}: 2 branches of a par both use the wire ${k}`); owner[k] = i; };
      for (const k of Object.keys(wires)) if (!(k in out) || out[k] !== wires[k] || writes(e, k, sig, flows)) { own(k); delete rest[k]; }
      for (const [k, v] of Object.entries(out)) if (!(k in wires) || wires[k] !== v || owner[k] === i) { own(k); made[k] = v; }
    }
    return { ...rest, ...made };
  }
  if (expr.map || expr.fold) {
    const inner = expr.map || expr.fold; const state = expr.state || [];
    const items = {}; const shared = {};
    for (const k of expr.over || []) if (!(k in wires) || !unwrap(wires[k])) throw new Error(`${where}: "over" names ${k}, which is not a collection wire in ${describe(wires)}`);
    for (const [k, t] of Object.entries(wires)) {
      const u = unwrap(t);
      if (u && !state.includes(k) && (!expr.over || expr.over.includes(k))) items[k] = u; else shared[k] = t;
    }
    const out = typeOfExpr(inner, { ...items, ...shared }, sig, flows, where + (expr.map ? '/map' : '/fold'));
    const result = {};
    for (const [k, t] of Object.entries(out)) {
      if (k in shared && shared[k] === t) {
        const touched = writes(inner, k, sig, flows);
        if (expr.map && touched) throw new Error(`${where}: a map cannot change the shared wire ${k}: ${t}. Use a fold with state ["${k}"].`);
        if (expr.fold && touched && !state.includes(k)) throw new Error(`${where}: the fold changes ${k} and does not name it as state`);
        result[k] = t;
      } else if (state.includes(k)) result[k] = t;
      else result[k] = `Dtry<${t}>`;
    }
    return result;
  }
  throw new Error(`${where}: not an expression: ${JSON.stringify(expr)}`);
}

// checkFlows(signature, list of workflows) -> a list of lines, each { ok, text }
export function checkFlows(sig, list) {
  const flows = Object.fromEntries(list.map((w) => [w.name, w]));
  return list.map((w) => {
    try {
      const out = typeOfExpr(w.expr, { ...w.dom }, sig, flows, w.name);
      const wrong = Object.entries(w.cod).filter(([k, t]) => out[k] !== t);
      if (wrong.length) throw new Error(`${w.name}: it says that it gives ${describe(w.cod)}, and its steps give ${describe(out)}`);
      const extra = Object.keys(out).filter((k) => !(k in w.cod));
      return { ok: true, text: `${w.name}: ${describe(w.dom)} -> ${describe(w.cod)}${extra.length ? `   (also leaves: ${extra.join(', ')})` : ''}` };
    } catch (e) { return { ok: false, text: e.message }; }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const refs = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'references');
  const sig = JSON.parse(fs.readFileSync(process.argv[2] || path.join(refs, 'signature.json'), 'utf8'));
  const list = JSON.parse(fs.readFileSync(process.argv[3] || path.join(refs, 'workflows.json'), 'utf8')).workflows;
  const lines = checkFlows(sig, list); const bad = lines.filter((l) => !l.ok).length;
  for (const l of lines) console.log(`${l.ok ? 'ok    ' : 'error '} ${l.text}`);
  console.log(`${list.length} workflows, ${bad} errors`);
  process.exit(bad ? 1 : 0);
}
