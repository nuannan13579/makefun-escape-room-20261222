# 🕰️ The Clockmaker's Study

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/nuannan13579/makefun-escape-room-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/nuannan13579/makefun-escape-room-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete, original escape-room game that plays offline in a desktop browser.
One locked study, three locks, and every clue already in plain sight.

## Play

Open `game/index.html` in Chrome — no server, no network, no build step.
Mouse clicks examine objects and use inventory; the keyboard drives the
keypad (`0–9`), the safe dial (`←`/`→`), hints (`H`) and closing panels (`Esc`).

## The clue chain

1. **Desk drawer keypad** — the wall clock stopped at a very specific time;
   the calendar says it was the day it all stopped.
2. **Glass cabinet** — the brass key from the drawer; a screwdriver waits inside.
3. **Floor safe dial** — the torn note talks about a year seen in a mirror;
   the lighthouse painting's plaque supplies the year.
4. **Door panel** — screwdriver off, battery in (from the safe), then a final
   code that combines two numbers you already know, per the sealed note.
5. **Iron key** — the last, honest lock. Dawn.

Stuck? The hint button reveals a little more each press, tuned to your current
blocker. The cat, regrettably, knows everything and says nothing.

## Layout

- `game/index.html` + `game/style.css` — page shell, HUD, zoom panels
- `game/src/scene.js` — the whole study hand-drawn on one canvas (moonlit
  window, painting, stopped clock, desk, dial safe, triple-locked door, cat)
- `game/src/puzzles.js` — codes, items, objectives, tiered hints
- `game/src/audio.js` — every sound synthesized with WebAudio; no audio files
- `game/src/main.js` — input, keypad/dial panels, inventory, victory
- `main.ts` — make.fun entry: copies `game/` + `screenshots/` out and writes
  `dossier.json` via the vendored library in `vendor/`

MIT licensed. Built for the make.fun escape-room competition.
