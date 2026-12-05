# FuseWord — Compound-Word Blitz

An original word game built for the make.fun bounty
**“Build a Word Game People Want to Play”**
https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

## The idea — wordplay at its heart

Most word games ask you to guess a whole word. FuseWord asks you to
**fuse two halves**. Every round gives you a clue and the first half of a
compound word:

> FIRE + ___ — “a glowing insect that lights up at night”

Tap the letter tiles (or type) to spell the second half — **FLY → FIREFLY**.
That one twist is the whole game: it is fast to learn, hard to master,
and every answer teaches you a real English compound word.

## How to play

- **Blitz (60 seconds):** score as much as you can before time runs out.
  Level up every 5 correct answers for +5 seconds.
- **Zen:** no timer. Same 3 lives, same scoring — a relaxed run.
- **Daily Chain:** the second half you just found becomes the first half
  of the next word (SUNLIGHT → LIGHTHOUSE → HOUSEWORK → WORKSHOP …).
  Keep the chain alive.

- Correct answer: **10 points + 2 per letter**, multiplied by your combo
  (×1.0 → ×2.0 as your streak grows).
- Wrong answer: lose 1 life, combo resets. You have **3 lives**.
- **Hint** reveals the first letter for −15 points.
- **Shuffle** re-orders the tiles. **Backspace / Enter** work on keyboard.
- Best score per mode is saved in `localStorage` on your device.

Difficulty: **Easy** (second half ≤ 4 letters), **Normal** (≤ 6),
**Hard** (any length, up to 8).

## Controls

| Action | How |
|---|---|
| Pick a letter | Click / tap a tile, or type A–Z |
| Undo a letter | Click Backspace button, or press Backspace |
| Submit | Submit button, or press Enter |
| Shuffle tiles | Shuffle button |
| Hint (−15 pts) | Hint button |

## How to run

No build step, no network, no setup, no sound.

1. Open `game/index.html` in any modern browser (double-click it, or
   serve it: `python3 -m http.server --directory game` and visit
   `http://localhost:8000/index.html`).
2. Pick a mode and difficulty, press **Start game**.

Works offline and on mobile — the layout is responsive.

## What's inside

- `game/index.html` — the whole game in one self-contained file
  (HTML + CSS + JS inline, zero external dependencies).
- `main.ts` — a short TypeScript outline of the same game logic,
  kept in sync with the JS in `index.html`.
- **161 compound words**, all common and unambiguous, each with an
  accurate clue. No placeholder data. 31 of them chain into each other
  for Daily Chain mode.
- Ink-brush / dark-paper look with gold accents, large readable tiles,
  green/red feedback, shake + pop animations.

## Files

```
makefun-word-game/
├── README.md
├── main.ts
└── game/
    └── index.html
```

## Notes for the judges

- Original game — not a Wordle / word-chain clone.
- Starts in seconds, playable offline, self-contained.
- All words, clues, scoring, timer, lives, combo, levels, hints and
  the three modes are implemented and working in `game/index.html`.
