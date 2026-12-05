# FuseWord

A self-contained browser word game: one HTML file, typed logic in `main.ts`,
and Node checks. Built for the make.fun bounty "Build a Word Game People
Want to Play" (not submitted yet).

## Status

Updated 2026-12-05. Works: 161 compounds, Blitz / Zen / Daily Chain, combo,
3 lives, hints, keyboard and touch, mobile layout. Both test scripts pass.
Not submitted to make.fun.

## Run

- Open `game/index.html` directly, or `node test/serve.mjs` then
  http://localhost:8123/game/
- `node test/selfcheck.mjs` — word data, chain depth, self-containment
- `node test/logic.test.mjs` — imports `main.ts` and tests the rules

## Map

- `game/index.html` — everything ships here. `WORDS` (161 rows) is the only
  word table; state, rendering, modes and the WebAudio synth are inline.
- `main.ts` — typed mirror of the game logic (runs on Node 24 type stripping).
- `test/serve.mjs` — dependency-free static server for the game.

## Decisions

- Daily Chain is a real chain: the deck holds a 12-word chain, and
  `dailyChain` runs a seeded DFS to a 10-word simple path, so every link
  is `second half === next first half`. Seeded by UTC day.
- Scoring: 10 + 2 per letter, times `1 + 0.15 x streak` capped at 2.5; the
  streak rises before scoring, so the first word already pays 1.15x.
- The word table lives only in `index.html`; both tests parse it from there,
  so `main.ts` and the page cannot drift on data.
- Tiles: answer letters plus at most 3 distractors, capped at 10.
