// FuseWord — Compound-Word Blitz
// Typed source for the game logic that ships inline in game/index.html.
// The shipped game is that one self-contained file (no build step); this
// module mirrors it so the rules can be read, tested and reused. The word
// table lives in game/index.html (const WORDS) and is parsed by the tests.

export type Mode = "blitz" | "zen" | "daily";
export type Difficulty = "easy" | "normal" | "hard";

export interface WordEntry {
  first: string; // first half, given to the player, e.g. "FIRE"
  second: string; // second half the player spells, e.g. "FLY"
  clue: string; // definition of the whole compound word
  full: string; // first + second, e.g. "FIREFLY"
}

export interface Tile {
  ch: string;
  used: boolean;
}

export interface GameState {
  mode: Mode;
  difficulty: Difficulty;
  score: number;
  streak: number; // consecutive correct answers, drives the combo
  bestStreak: number;
  lives: number; // starts at 3
  level: number; // +1 every 5 correct answers
  found: number;
  correct: number;
  attempts: number;
  used: Record<string, true>; // words already served in this run
  current: WordEntry | null;
  seq: WordEntry[]; // the fixed Daily Chain sequence
  index: number; // position in seq
  guess: number[]; // tile indices, in the order the player picked them
  tiles: Tile[];
  hintUsed: boolean;
}

export const MODE_LABEL: Record<Mode, string> = {
  blitz: "Blitz",
  zen: "Zen",
  daily: "Daily Chain",
};
export const DIFF_MAX: Record<Difficulty, number> = { easy: 4, normal: 6, hard: 99 };
export const DAILY_LEN = 10;
export const TILE_TOTAL = 10; // answer letters plus up to three distractors
export const BLITZ_MS = 60_000;
export const LEVEL_BONUS_MS = 5_000;

/** Combo multiplier: 1.0, then +0.15 per correct answer, capped at 2.5. */
export function comboMultiplier(streak: number): number {
  return 1 + Math.min(streak, 10) * 0.15;
}

/** Points for a correct answer: 10 + 2 per letter, times the combo. */
export function scoreFor(word: WordEntry, streak: number): number {
  return Math.round((10 + word.second.length * 2) * comboMultiplier(streak));
}

/** UTC day index, the seed of the Daily Chain. */
export function dayNumber(now: number = Date.now()): number {
  return Math.floor((now - Date.UTC(2026, 0, 1)) / 86_400_000);
}

export function hashSeed(text: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32: a small deterministic PRNG for the daily sequence. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return function next(): number {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: T[], rng: () => number): T[] {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

/**
 * Today's Daily Chain: a simple path of `target` words where each word's
 * second half is the next word's first half. Deterministic per UTC day, so
 * everyone plays the same chain. Falls back to the longest chain found.
 */
export function dailyChain(deck: WordEntry[], target: number, day: number): WordEntry[] {
  const rng = seededRandom(hashSeed(`fuseword-daily-${day}`));
  let best: WordEntry[] = [];

  function walk(path: WordEntry[], seen: Record<string, true>): WordEntry[] | null {
    if (path.length > best.length) best = path.slice();
    if (path.length === target) return path;
    const last = path[path.length - 1];
    const next = shuffle(
      deck.filter((w) => w.first === last.second && !seen[w.full]),
      rng,
    );
    for (const word of next) {
      seen[word.full] = true;
      path.push(word);
      const done = walk(path, seen);
      if (done) return done;
      path.pop();
      delete seen[word.full];
    }
    return null;
  }

  for (const start of shuffle(deck.slice(), rng)) {
    const seen: Record<string, true> = { [start.full]: true };
    const path = walk([start], seen);
    if (path) return path;
  }
  return best;
}

/** Blitz and Zen: a random unused word within the difficulty's second-half cap. */
export function pickWord(
  deck: WordEntry[],
  used: Record<string, true>,
  difficulty: Difficulty,
  random: () => number = Math.random,
): WordEntry {
  const max = DIFF_MAX[difficulty];
  let pool = deck.filter((w) => !used[w.full] && w.second.length <= max);
  if (pool.length === 0) pool = deck.filter((w) => w.second.length <= max);
  return pool[Math.floor(random() * pool.length)];
}

/** The tile bank: the answer's letters plus up to three distractors, shuffled. */
export function buildTiles(word: WordEntry, random: () => number = Math.random): Tile[] {
  const tiles: Tile[] = word.second.split("").map((ch) => ({ ch, used: false }));
  const extras = Math.min(3, Math.max(0, TILE_TOTAL - tiles.length));
  const bag = "AEIOUSTRNMLPDCGBK";
  for (let i = 0; i < extras; i += 1) {
    tiles.push({ ch: bag[Math.floor(random() * bag.length)], used: false });
  }
  return shuffle(tiles, random);
}

/** What the player has spelled so far. */
export function guessText(state: GameState): string {
  return state.guess.map((i) => state.tiles[i].ch).join("");
}

/**
 * Submit the current guess. Mutates the state the way the page does and
 * returns the result so the caller can play the sound and show the message.
 */
export function submitGuess(
  state: GameState,
): { result: "correct" | "wrong" | "incomplete"; points: number; word: WordEntry | null } {
  const word = state.current;
  if (!word) return { result: "incomplete", points: 0, word };
  if (state.guess.length < word.second.length) {
    return { result: "incomplete", points: 0, word };
  }
  state.attempts += 1;
  if (guessText(state) !== word.second) {
    state.lives = Math.max(0, state.lives - 1);
    state.streak = 0;
    return { result: "wrong", points: 0, word };
  }
  state.correct += 1;
  state.found += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const points = scoreFor(word, state.streak);
  state.score += points;
  if (state.found % 5 === 0) state.level += 1;
  return { result: "correct", points, word };
}

/** Passing a word costs a life, like a wrong answer. */
export function passWord(state: GameState): void {
  state.lives = Math.max(0, state.lives - 1);
  state.streak = 0;
}

/** A hint fills the first letter for a flat 15 points. */
export const HINT_COST = 15;
export function hint(state: GameState): number {
  const word = state.current;
  if (!word || state.hintUsed || state.score < HINT_COST) return -1;
  const index = state.tiles.findIndex((t) => !t.used && t.ch === word.second[0]);
  if (index < 0) return -1;
  state.score -= HINT_COST;
  state.hintUsed = true;
  state.tiles[index].used = true;
  state.guess.push(index);
  return index;
}

/** Best score per mode is kept on the device, one key per mode. */
export function bestScoreKey(mode: Mode): string {
  return `fw:best:${mode}`;
}
