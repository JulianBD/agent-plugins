#!/usr/bin/env node
// style-check.mjs — check text against references/style.md.
// Usage: node style-check.mjs <file.html|file.md|file.txt>
// Prints errors and warnings with the sentence they are in. Exits 1 if
// there are errors. It reads prose only: <pre>, <code> and fenced or inline
// code are not checked, and inline code counts as one word.

import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: node style-check.mjs <file>");
  process.exit(2);
}
const source = readFileSync(file, "utf8");

const MAX_DESCRIBE = 25;
const MAX_INSTRUCT = 20;
const MAX_PARAGRAPH = 6;

const BANNED = [
  // rule 7: emphasis and feeling
  "very", "really", "simply", "just", "clearly", "obviously", "basically", "essentially", "crucially",
  "importantly", "notably", "elegant", "powerful", "of course",
  // rule 8: Latin abbreviations
  "e\\.g\\.", "i\\.e\\.", "etc\\.?", "via", "vs\\.?",
  // rule 13
  "may", "might", "should", "would",
  // the table
  "utilize", "utilise", "leverage", "approximately", "commence", "initiate", "terminate", "prior to",
  "subsequently", "in order to", "numerous", "demonstrate", "facilitate", "additional", "sufficient",
  "obtain", "however", "therefore", "whilst", "whereas", "a number of", "due to the fact that",
  "in the event that", "with regard to",
];

// -ing words that are not verb forms, or that the standard permits.
const ING_OK = new Set([
  "thing", "things", "nothing", "something", "anything", "everything", "during", "string", "strings",
  "meaning", "meanings", "heading", "headings", "reading", "readings", "king", "ring", "bring", "single",
]);

const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"');

// Split the file into blocks of prose: { kind, text }.
function blocks(text) {
  const out = [];
  if (/<(p|li|h[1-6]|reading-[a-z]+)\b[^>]*>/i.test(text)) {
    const cleaned = text.replace(/<pre[\s\S]*?<\/pre>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ");
    const re = /<(p|li|h[1-6]|td|th|blockquote|reading-use|reading-omitted|reading-restate)\b[^>]*>([\s\S]*?)<\/\1>/gi;
    for (const m of cleaned.matchAll(re)) {
      const inner = m[2].replace(/<code[\s\S]*?<\/code>/gi, " CODE ").replace(/<[^>]+>/g, " ");
      out.push({ kind: m[1].toLowerCase(), text: decode(inner).replace(/\s+/g, " ").trim() });
    }
  } else {
    const cleaned = text.replace(/```[\s\S]*?```/g, " ").replace(/`[^`\n]*`/g, " CODE ");
    for (const para of cleaned.split(/\n\s*\n/)) {
      // A list or a table: each item or row is its own block. Table
      // separator rows are skipped.
      const lines = para.split("\n").filter((l) => l.trim());
      const itemized = lines.length > 1 && lines.every((l) => /^\s*([-*]\s|\d+\.\s|\|)/.test(l) || /^\s{2,}\S/.test(l));
      const parts = itemized
        ? lines.reduce((acc, l) => (/^\s{2,}\S/.test(l) && acc.length ? (acc[acc.length - 1] += " " + l) : acc.push(l), acc), [])
            .filter((l) => !/^\s*\|[\s|:-]+\|\s*$/.test(l))
        : [para];
      for (const part of parts) {
        const isRow = /^\s*\|/.test(part);
        const t = part.replace(/^\s*(#+|[-*]|\d+\.|>|\|)\s*/gm, "").replace(/[*_]/g, " ").replace(/\s*\|\s*/g, isRow ? ": " : " ").replace(/:\s*$/, "").replace(/\s+/g, " ").trim();
        if (t) out.push({ kind: /^\s*#/.test(part) ? "h2" : isRow ? "td" : "p", text: t });
      }
    }
  }
  return out.filter((b) => b.text);
}

// A sentence ends at . ? ! or : followed by a space and a capital, a quote or a digit.
const sentences = (text) => text.split(/(?<=[.?!])["')]?\s+(?=["'(]?[A-Z0-9])/).map((s) => s.trim()).filter(Boolean);
const words = (s) => s.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w));

const errors = [];
const warnings = [];
const short = (s) => (s.length > 110 ? s.slice(0, 107) + "..." : s);

for (const block of blocks(source)) {
  const parts = sentences(block.text);
  if (block.kind === "p" && parts.length > MAX_PARAGRAPH) {
    errors.push(`paragraph has ${parts.length} sentences (maximum ${MAX_PARAGRAPH}): ${short(block.text)}`);
  }
  for (const sentence of parts) {
    const n = words(sentence).length;
    const instruct = block.kind === "reading-restate" || /\?$/.test(sentence);
    const limit = instruct ? MAX_INSTRUCT : MAX_DESCRIBE;
    if (n > limit) errors.push(`${n} words (maximum ${limit}): ${short(sentence)}`);

    // Text in double quotation marks is a quotation from the source.
    const own = sentence.replace(/"[^"]*"/g, " QUOTE ");

    for (const b of BANNED) {
      const m = new RegExp(`(^|[^A-Za-z])(${b})(?![A-Za-z])`, "i").exec(own);
      if (m) errors.push(`"${m[2]}": ${short(sentence)}`);
    }
    if (/;/.test(own)) errors.push(`semicolon: ${short(sentence)}`);
    if (/\s[—–]\s|--/.test(own)) errors.push(`dash between clauses: ${short(sentence)}`);

    const perfect = /\b(has|have|had)\s+(not\s+)?(been|\w+ed|shown|given|written|become|made|done|gone|seen|taken|found)\b/i.exec(own);
    if (perfect) errors.push(`perfect form "${perfect[0]}": ${short(sentence)}`);
    const progressive = /\b(is|are|was|were|am|be)\s+(not\s+)?(\w+ing)\b/i.exec(own);
    if (progressive && !ING_OK.has(progressive[3].toLowerCase())) errors.push(`progressive form "${progressive[0]}": ${short(sentence)}`);

    const passive = /\b(is|are|was|were|be|been)\s+(not\s+)?(\w+ed|shown|given|written|made|done|seen|taken|found|hidden|built|kept|read|sent)\b/i.exec(own);
    if (passive) warnings.push(`possible passive "${passive[0]}": ${short(sentence)}`);
    for (const m of own.matchAll(/\b([A-Za-z]+ing)\b/g)) {
      if (!ING_OK.has(m[1].toLowerCase())) warnings.push(`-ing word "${m[1]}": ${short(sentence)}`);
    }
  }
}

for (const e of errors) console.log(`error    ${e}`);
for (const w of warnings) console.log(`warning  ${w}`);
console.log(`${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
