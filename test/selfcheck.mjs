// Self-check for the shipped game file: word data, structure, self-containment.
// Run: node test/selfcheck.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const html = readFileSync(join(root, "game", "index.html"), "utf8");

let failures = 0;
function check(label, condition, detail) {
  if (condition) {
    console.log(`ok   ${label}`);
  } else {
    failures += 1;
    console.log(`FAIL ${label}${detail ? " — " + detail : ""}`);
  }
}

// 1. The word table is the single source of truth inside index.html.
const table = html.match(/const WORDS = \[([\s\S]*?)\n\];/);
check("WORDS table found", Boolean(table));
const words = table ? new Function(`return [${table[1]}];`)() : [];
check("161 compound words", words.length === 161, `found ${words.length}`);

const shape = /^[A-Z]+$/;
const full = new Map();
const clues = new Map();
let badShape = [];
let badClue = [];
for (const [first, second, clue] of words) {
  if (!shape.test(first) || !shape.test(second)) badShape.push(`${first}+${second}`);
  if (typeof clue !== "string" || clue.trim().length < 8) badClue.push(`${first}+${second}`);
  if (first.length < 2 || second.length < 2 || second.length > 8) badShape.push(`${first}+${second} (length)`);
  full.set(first + second, (full.get(first + second) || 0) + 1);
  clues.set(clue, (clues.get(clue) || 0) + 1);
}
check("every half is A-Z and 2-8 letters", badShape.length === 0, badShape.join(", "));
check("every clue is a real sentence fragment", badClue.length === 0, badClue.join(", "));

const dupWords = [...full].filter(([, n]) => n > 1).map(([w]) => w);
check("no duplicate compound word", dupWords.length === 0, dupWords.join(", "));
const dupClues = [...clues].filter(([, n]) => n > 1).map(([c]) => c);
check("no duplicate clue", dupClues.length === 0, dupClues.join(", "));

// 2. Daily Chain needs links: a word whose second half starts another word.
const starts = new Set(words.map(([first]) => first));
const links = words.filter(([, second]) => starts.has(second));
check("daily chain has at least 12 links", links.length >= 12, `${links.length} links`);

// 2b. Daily Chain promises a ten-word chain; prove the deck can produce one.
const deck = words.map(([first, second]) => ({ first, second, full: first + second }));
const linkable = new Map();
for (const w of deck) {
  if (!linkable.has(w.first)) linkable.set(w.first, []);
  linkable.get(w.first).push(w);
}
let longest = 0;
function walkChain(path, seen) {
  if (path.length > longest) longest = path.length;
  const last = path[path.length - 1];
  for (const next of linkable.get(last.second) || []) {
    if (seen.has(next.full)) continue;
    seen.add(next.full);
    path.push(next);
    walkChain(path, seen);
    path.pop();
    seen.delete(next.full);
  }
}
for (const w of deck) walkChain([w], new Set([w.full]));
check("deck can chain ten words in a row", longest >= 10, `longest chain ${longest}`);
check("the game asks for a ten-word daily chain", /const DAILY_LEN = 10;/.test(html));

// 3. Self-contained: no external scripts, styles, images or fonts.
const external = [...html.matchAll(/(?:src|href)=["'](https?:)?\/\//gi)].map((m) => m[0]);
check("no external asset references", external.length === 0, external.join(", "));
check("no fetch/XHR in the game", !/\bfetch\s*\(|XMLHttpRequest/.test(html));
check("single self-contained file under 120 KB", Buffer.byteLength(html) < 120 * 1024, `${Buffer.byteLength(html)} bytes`);

// 4. The pieces the brief asks for exist in the page.
for (const id of ["menu", "game", "end", "startBtn", "slots", "tiles", "submitBtn", "hintBtn", "passBtn"]) {
  check(`#${id} present`, html.includes(`id="${id}"`));
}
for (const mode of ["blitz", "zen", "daily"]) {
  check(`mode "${mode}" wired`, html.includes(`data-mode="${mode}"`));
}

if (failures) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log(`\nall checks passed — ${words.length} words, ${links.length} chain links`);
