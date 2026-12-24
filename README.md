[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/pro123666/fuseword-blitz/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/pro123666/fuseword-blitz/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# FuseWord — Compound-Word Blitz

> **Looking for the newer iteration?** [FuseWord 2](https://github.com/pro123666/fuseword2) adds a larger word bank, Campaign and Daily modes, a downloadable standalone HTML build, and updated feedback. This repository preserves the original game and its rules.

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
  Every 5 correct answers levels you up and adds **+5 seconds**.
- **Zen:** no timer. Same 3 lives, same scoring — a relaxed run.
- **Daily Chain:** ten words in one real chain. The second half you just
  found is the first half of the next word, for the whole run
  (MOONLIGHT → LIGHTHOUSE → HOUSEWORK → WORKSHOP → SHOPFRONT …).
  The chain is seeded by the UTC date, so everyone plays the same one.

- Correct answer: **10 points + 2 per letter**, multiplied by your combo.
- Combo: **×1.0**, then **+0.15** per correct answer in a row, up to **×2.5**.
- Wrong answer: lose 1 life, combo resets. You have **3 lives**.
- **Hint** fills the first letter for −15 points (needs 15 points banked).
- **Shuffle** re-orders the tiles. **Undo**, **Backspace** and **Enter** work.
- Best score per mode is saved in `localStorage` on your device.

Difficulty: **Short** (second half ≤ 4 letters), **Medium** (≤ 6),
**Long** (up to 8). Daily Chain ignores difficulty — the chain is fixed.

## Controls

| Action | How |
|---|---|
| Pick a letter | Click / tap a tile, or type A–Z |
| Undo a letter | Undo button, or press Backspace |
| Submit | Fuse button, or press Enter |
| Shuffle tiles | Shuffle button |
| Hint (−15 pts) | Hint button |
| Pass (−1 life) | Pass button |

## How to run

No build step, no network, no setup.

1. Open `game/index.html` in any modern browser (double-click it).
2. Or serve it: `node test/serve.mjs` and visit
   `http://localhost:8123/game/`.
3. Pick a mode and difficulty, press **Start**.

Works offline and on mobile — the layout is responsive.

## Tests

```sh
node test/selfcheck.mjs    # word data, structure, self-containment
node test/logic.test.mjs   # scoring, tiles, hints, the daily chain
```

`selfcheck` proves the deck holds 161 unique compounds, every clue is
distinct, and a ten-word linked chain exists. `logic.test.mjs` parses the
same word table and runs `main.ts`'s functions against it.

## What's inside

- `game/index.html` — the whole game in one self-contained file
  (HTML + CSS + JS inline, zero external dependencies, tiny WebAudio synth).
- `main.ts` — typed source for the same logic (scoring, tiles, hints,
  daily chain), kept in sync with the JS in `index.html`.
- **161 compound words**, all common and unambiguous, each with an
  accurate clue. 33 of them can start or continue a chain, and the deck
  holds a 12-word chain for Daily Chain to cut a ten-word run from.
- Ink-brush / dark-paper look with gold accents, large readable tiles,
  green/red feedback, shake + pop animations.

## Files

```
fuseword/
├── README.md
├── main.ts
├── game/
│   └── index.html
└── test/
    ├── selfcheck.mjs
    ├── logic.test.mjs
    └── serve.mjs
```

## Notes for the judges

- Original game — not a Wordle / word-chain clone: the twist is that the
  clue describes the whole compound and the first half is handed to you,
  so you are always reasoning about a missing half, never guessing blind.
- Starts in seconds, playable offline, self-contained, mobile-friendly.
- Three modes, combo scoring, three lives, hints, keyboard and touch.
