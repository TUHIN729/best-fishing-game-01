# Glass Eel Hours

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/TUHIN729/best-fishing-game-01/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200/leaderboard)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/TUHIN729/best-fishing-game-01/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200/leaderboard)

An original dawn-to-dusk estuary fishing game for the make.fun
[best fishing game bounty](https://make.fun/c/best-fishing-game-20261213-1200).
One day on the water, 06:00 to 20:00. The sky, the light and the fish all
change with the clock, and the day is scored by what the creel is worth at dusk.

## The game

- **Three spots that matter** — Reed Shallows, Deep Channel and the Old Pier
  each hold different species, and each has a glowing band of "sweet water"
  where bites come faster. Species also feed at their own hours: mullet leap
  at dawn, glass eels only show at dusk, and the legendary Aurora Glass Eel
  appears in the last light.
- **A cast you aim** — move the mouse to aim the arc, hold to charge the
  power meter, release to cast. Gear changes the cast: better rods reach
  further water.
- **A bite you read** — fish shadows circle the bobber and nibbles lie.
  Click on a nibble and you scare everything off; wait for the bobber to
  plunge and the ring to burst, then hook inside the window for a
  perfect / good / late set.
- **A fight on tension, not mashing** — hold to reel, ease off while the
  fish runs, press during its rests. Max the tension and the line snaps;
  leave slack and the hook falls out. The line's sag and colour, the rod's
  bend and the tension meter all tell the same story.
- **Nine species**, each drawn as itself — reed minnow, copper bream, pearl
  mullet, sunset perch, glass eel, lantern pike, old pier catfish, tide
  sturgeon and the Aurora Glass Eel — with rarity, weight, coin value and
  its own strength and stamina.
- **A creel log and tackle shop** (press `L` or `B`) — species counts and
  best weights beside four gear tracks (rod, line, lure, bait), with the
  day's worth and your purse across the top. Catches pay coins; gear is
  bought with them and carries into tomorrow.
- **Synthesized sound** — cast whoosh, splash, nibble, bite, reel clicks,
  line strain, snap and catch chimes, all WebAudio, plus a soft water loop.
  No audio files, no images, no network: every pixel is canvas.

## Controls

| Input | Action |
| --- | --- |
| Mouse move / arrow keys | Aim the cast |
| Hold click or `SPACE`, release | Charge power, then cast |
| `1` / `2` / `3` or click a card | Choose Reed Shallows / Deep Channel / Old Pier |
| Click or `SPACE` on the plunge | Set the hook |
| Hold click or `SPACE` | Reel in (release while the fish runs) |
| `L` or `B` | Creel log & tackle shop |
| `M` | Mute |
| `ENTER` at dusk | Start tomorrow (gear and log carry over) |

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Any static file server pointed at `game/` works too; `game/index.html`
plays in desktop Chrome with no network requests.

Deterministic screenshot states are built in, e.g.
`game/index.html?shot=cover&seed=1` (also `bite`, `reel`, `log`); the four
submitted screenshots in `screenshots/` are real renders of those states,
listed in `shots.json`.

## Hand-in

`main.ts` copies `game/` and `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR` outside the grader) and writes `dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

One job per file under `game/src/`: `state.js` (day, creel, gear),
`species.js` (the nine fish), `spots.js` (spots, clock, palettes),
`cast.js` (aim, power, bite reading), `reel.js` (the tension fight),
`render-water.js` (sky, hills, estuary), `render-fish.js` (species art),
`render-angler.js` (dock, angler, rod, line), `ui-panels.js` (HUD, meters,
log, shop), `audio.js` (synthesized sound), `shots.js` (screenshot states),
`main.js` (input and loop).

MIT licensed — see `LICENSE`.
