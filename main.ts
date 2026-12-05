// FuseWord — Compound-Word Blitz
// TypeScript outline of the game logic implemented in game/index.html.
// The shipped game is the single self-contained index.html (no build step);
// this file is the typed source outline, kept in sync with that JS.

export type Mode = "blitz" | "zen" | "chain";
export type Difficulty = "easy" | "normal" | "hard";

export interface WordEntry {
  first: string; // first half, e.g. "FIRE"
  second: string; // second half to spell, e.g. "FLY"
  clue: string; // definition of the full compound word
}

// 161 entries in game/index.html (WORDS). Example:
export const EXAMPLE_WORD: WordEntry = {
  first: "FIRE",
  second: "FLY",
  clue: "a glowing insect that lights up at night",
};

export interface GameState {
  mode: Mode;
  difficulty: Difficulty;
  score: number;
  streak: number;
  bestStreak: number;
  lives: number; // 3
  level: number; // +1 every 5 correct
  found: number;
  correct: number;
  attempts: number;
  timeLeft: number; // 60 in Blitz, Infinity in Zen
  chainFirst: string | null; // Daily Chain: previous answer's second half
  current: WordEntry | null;
  guess: string[];
}

/** Pick the next word. In Chain mode, prefer a word whose first half
 *  equals the previous answer's second half; otherwise fall back to
 *  a random unused word from the difficulty-filtered pool. */
export function pickWord(
  words: WordEntry[],
  used: Set<string>,
  difficulty: Difficulty,
  chainFirst: string | null,
): WordEntry {
  const pool = words.filter(
    (w) =>
      !used.has(w.first + w.second) &&
      (difficulty === "easy"
        ? w.second.length <= 4
        : difficulty === "normal"
          ? w.second.length <= 6
          : true),
  );
  if (chainFirst) {
    const chained = pool.filter((w) => w.first === chainFirst);
    if (chained.length) return chained[Math.floor(Math.random() * chained.length)];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Build the tile bank: the answer's letters + distractors, shuffled,
 *  capped at 10 tiles so the board stays readable on mobile. */
export function buildTiles(answer: string): string[] {
  const letters = answer.split("");
  const distractors = "AEIOUSTRNMLPDCGBK".split("");
  while (letters.length < Math.min(10, answer.length + 4)) {
    letters.push(distractors[Math.floor(Math.random() * distractors.length)]);
  }
  return letters.sort(() => Math.random() - 0.5);
}

/** Score for a correct answer: 10 + 2 per letter, times the combo
 *  multiplier (1 + min(streak, 10) * 0.1, capped at x2.0). */
export function scoreFor(word: WordEntry, streak: number): number {
  const multiplier = 1 + Math.min(streak, 10) * 0.1;
  return Math.round((10 + word.second.length * 2) * multiplier);
}

/** Submit a guess. Returns "correct" | "wrong". Caller updates
 *  lives / streak / level / timer from the result. */
export function submitGuess(state: GameState, guess: string): "correct" | "wrong" {
  state.attempts++;
  if (state.current && guess === state.current.second) {
    state.correct++;
    state.found++;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.score += scoreFor(state.current, state.streak);
    if (state.found % 5 === 0) {
      state.level++;
      if (state.mode === "blitz") state.timeLeft += 5; // level-up time bonus
    }
    if (state.mode === "chain") state.chainFirst = state.current.second;
    return "correct";
  }
  state.lives--;
  state.streak = 0;
  return "wrong";
}

/** Best score per mode, persisted in localStorage by the browser game. */
export function bestScoreKey(mode: Mode): string {
  return `fuseword_best_${mode}`;
}
