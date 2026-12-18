# KITEFALL — festival kite-duel card game

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/RenaldiRenaldi/best-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/RenaldiRenaldi/best-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A bright festival-sky kite-duel card game for **Make the best card game**
(make.fun). Giant illustrated diamond kites *are* the cards: fly them into
LOW, MID and HIGH sky, read the wind, and cut your rival's string.

**One rule: beat their kite by 3 in a lane to cut the string (+5).**

## How to play

- Each **gust** you and the rival alternate playing 3 kite cards into the
  3 sky lanes, then lanes score and clear.
- **Wind** favours LOW or HIGH each gust: **+2** in that lane, **−2** in the
  opposite lane, MID 0. Effective height = card HEIGHT + wind, and the maths
  is printed on every kite (e.g. `7+2=9`).
- **Cut:** play a kite beating the rival kite in that lane by **3+** → their
  string is cut, **+5** festival points, their kite spirals down. They can
  cut you back.
- **Lane score:** at gust end the higher kite in each lane scores the
  difference; unopposed kites score a little too; ties score nothing.
- **Ladder:** your three kites in one suit, ascending LOW < MID < HIGH, is a
  **ladder: +6**.
- **Intent:** the rival's next move is badged before you play
  ("holds a CUT aimed at MID!") — block it, bait it, or cut first.
- **Forecast:** select a card and every lane badge previews the exact
  result of playing it there — cut, lane win, ladder formed or broken —
  so each play is a readable trade-off, never a guess.
- **Campaign:** first to **30** wins a festival. Win 5 festivals against
  Pippa Vale, Bram Kite, Sora Lin, Madame Vex and King Alto. Between
  festivals draft **1 of 3** cards into your deck and take a
  **tail-ribbon relic** (tailwind, razor string, ladder kite, deep pocket,
  second gust, steady hand).

The deck is 36 illustrated kites: 4 suits told apart by shape *and* colour —
crimson diamond ◆ (faceted gem), teal delta ▲ (stripes), gold orb ● (sun rays),
violet box ■ (waves) — heights 1–9, all art procedural SVG, no image files.

## Controls

- Mouse: click a card, then click a lane.
- Keyboard: `1–6` pick card · `Q W E` (or arrows) lanes · `Space` continue ·
  `R` restart · `M` mute · `H` help · `Esc` menu.

## Run it

Static files only, no build step, no network at runtime:

```sh
node serve.ts          # http://localhost:8080
```

Deterministic scenes for screenshots: `?shot=duel|title|draft|results&seed=7`
(see `shots.json`). Any run can be seeded with `?seed=<number>`.

Entry program (copies `game/` + `screenshots/` to `MAKEFUN_OUTPUT_DIR` or
`/output` and writes `dossier.json`):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

- `game/index.html`, `game/style.css` — page shell and the festival-sky table.
- `game/src/config.js` — suits, lanes, rivals, relics, campaign data.
- `game/src/deck.js` — seeded RNG and deck building.
- `game/src/rules.js` — wind, effective height, cuts, ladders, gust scoring.
- `game/src/ai.js` — rival brain and its public intent badge.
- `game/src/render.js` — procedural kite art and every screen.
- `game/src/input.js` — mouse/keyboard and stage scaling.
- `game/src/audio.js` — WebAudio plucks, wind, cut snap, fanfare (no files).
- `game/src/shots.js` — deterministic screenshot scenes.
- `game/src/main.js` — game state and campaign flow.
- `main.ts`, `serve.ts`, `vendor/makefun-game.ts` — entry program, local
  server, and the vendored make.fun dossier library.

Screenshots in `screenshots/`: `1-duel.jpg` (cover — mid-duel cut moment,
both hands, wind and score maths), `2-title.jpg`, `3-draft.jpg`,
`4-results.jpg` (victory and defeat panels with the campaign ledger).

MIT licensed. Built for the make.fun card-game competition, December 2026.
