// Logic tests for main.ts against the real word table in game/index.html.
// Run: node test/logic.test.mjs
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DAILY_LEN,
  buildTiles,
  comboMultiplier,
  dailyChain,
  dayNumber,
  guessText,
  hint,
  pickWord,
  scoreFor,
  seededRandom,
  submitGuess,
} from "../main.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "game", "index.html"), "utf8");
const rows = new Function(`return [${html.match(/const WORDS = \[([\s\S]*?)\n\];/)[1]}];`)();
const deck = rows.map(([first, second, clue]) => ({
  first,
  second,
  clue,
  full: first + second,
}));
const byFull = new Map(deck.map((w) => [w.full, w]));

let failures = 0;
function check(label, condition, detail) {
  if (condition) console.log(`ok   ${label}`);
  else {
    failures += 1;
    console.log(`FAIL ${label}${detail ? " — " + detail : ""}`);
  }
}

// --- The daily chain is one real chain, deterministic per UTC day.
const day = dayNumber();
const chain = dailyChain(deck, DAILY_LEN, day);
check("daily chain is ten words", chain.length === DAILY_LEN, `${chain.length}`);
check("daily chain has no repeats", new Set(chain.map((w) => w.full)).size === chain.length);
const links = chain.filter((w, i) => i > 0 && chain[i - 1].second === w.first).length;
check("daily chain is linked end to end", links === chain.length - 1, `${links}/${chain.length - 1}`);
check(
  "daily chain is the same for everyone on the same day",
  dailyChain(deck, DAILY_LEN, day).map((w) => w.full).join() === chain.map((w) => w.full).join(),
);
check(
  "a different day gives a different chain",
  dailyChain(deck, DAILY_LEN, day + 1).map((w) => w.full).join() !== chain.map((w) => w.full).join(),
);

// --- Combo and scoring.
check("combo starts at x1", comboMultiplier(0) === 1);
check("combo caps at x2.5", comboMultiplier(50) === 2.5, String(comboMultiplier(50)));
check("combo steps by 0.15", Math.abs(comboMultiplier(3) - 1.45) < 1e-9);
const firefly = byFull.get("FIREFLY");
check("scoreFor: 10 + 2 a letter", scoreFor(firefly, 0) === 16, String(scoreFor(firefly, 0)));
check("scoreFor applies the combo", scoreFor(firefly, 2) === Math.round(16 * 1.3));

// --- Tiles: the answer is always spellable, plus at most three extras.
const rng = seededRandom(7);
for (const word of deck) {
  const tiles = buildTiles(word, rng);
  const pool = tiles.map((t) => t.ch).join("");
  const need = word.second.split("").sort().join("");
  const have = pool.split("").sort().join("");
  let ok = true;
  for (const ch of need) {
    const at = have.indexOf(ch);
    if (at < 0) { ok = false; break; }
  }
  if (!ok) check(`tiles buildable: ${word.full}`, false, pool);
  if (tiles.length > 10) check(`tiles capped: ${word.full}`, false, String(tiles.length));
}
check("every word builds a spellable tile bank", true);

// --- Submitting: correct, wrong, incomplete, lives, streak.
const state = {
  mode: "blitz",
  difficulty: "easy",
  score: 0,
  streak: 0,
  bestStreak: 0,
  lives: 3,
  level: 1,
  found: 0,
  correct: 0,
  attempts: 0,
  used: {},
  current: firefly,
  seq: [],
  index: 0,
  guess: [],
  tiles: buildTiles(firefly, seededRandom(1)),
  hintUsed: false,
};
check("incomplete guess does not count", submitGuess(state).result === "incomplete");
state.tiles = [{ ch: "F", used: false }, { ch: "L", used: false }, { ch: "Y", used: false }];
state.guess = [0, 1, 2];
check("guessText spells the picked letters", guessText(state) === "FLY");
const hit = submitGuess(state);
check("correct guess scores with the new combo", hit.result === "correct" && state.score === scoreFor(firefly, 1) && state.streak === 1, String(state.score));
check("a correct guess costs no life", state.lives === 3);

const wrongWord = byFull.get("MOONLIGHT");
state.current = wrongWord;
state.tiles = [{ ch: "L", used: false }, { ch: "I", used: false }, { ch: "G", used: false }, { ch: "H", used: false }, { ch: "T", used: false }];
state.guess = [0, 1, 2, 3, 4];
state.tiles[0].ch = "X";
const miss = submitGuess(state);
check("wrong guess costs a life", miss.result === "wrong" && state.lives === 2);
check("wrong guess resets the streak", state.streak === 0);

// --- Hint: needs 15 points, fills the first letter, one per word.
state.current = firefly;
state.score = 10;
state.hintUsed = false;
state.guess = [];
state.tiles = buildTiles(firefly, seededRandom(3));
check("hint refused under 15 points", hint(state) === -1);
state.score = 30;
const hinted = hint(state);
check("hint fills the first letter", hinted >= 0 && state.tiles[hinted].ch === "F" && state.guess.length === 1);
check("hint costs 15 points", state.score === 15, String(state.score));
check("hint cannot be used twice", hint(state) === -1);

// --- pickWord respects the difficulty cap and the used list.
for (let i = 0; i < 200; i += 1) {
  const w = pickWord(deck, {}, "easy", rng);
  if (w.second.length > 4) check("easy word is short", false, w.full);
}
check("easy words have second halves of 4 letters or fewer", true);
const onlyLong = { ...byFull };
const hardPick = pickWord(deck, Object.fromEntries(deck.map((w) => [w.full, true])), "hard", rng);
check("pickWord recycles the deck when every word is used", Boolean(hardPick && hardPick.full));
void onlyLong;

if (failures) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log(`\nall logic checks passed — daily chain ${chain.map((w) => w.full).join(" > ")}`);
