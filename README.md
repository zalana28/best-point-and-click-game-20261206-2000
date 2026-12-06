[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zalana28/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zalana28/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

A complete, original point-and-click adventure that plays offline in a desktop browser. Old Mara, keeper of Gull Rock for forty years, has one night left before the storm hits — and the beacon lamp is dry. You are Pip, her apprentice in a yellow raincoat. Talk, look, pick things up, and mind the lens.

**Bounty:** [Make the best point and click game — $100](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

## The game

- **One painted room, one stormy night.** A cottage interior drawn entirely in code: the storm window with the dark lighthouse outside, a crackling fireplace, a dusty bookshelf, an iron-bound sea-chest, and the brass lamp on the oak table.
- **A real puzzle chain, solved from the story.** Talk to Mara and she hands you the oil can and matches. Fill the brass lamp, light it — and the lamplight finds the lens key hidden on the shelf. The key opens the sea-chest; the spare lens inside fits the beacon housing at the window. Every step follows from the last.
- **An NPC who remembers.** Mara's lines change after every step — she nags about oil before the lamp is filled, points at the shelf once it burns, and cheers the lens home.
- **Click to walk, click to use.** Pip walks to whatever you click and uses it on arrival. The cursor names what answers back ("Talk to Old Mara", "Use Matches on Brass lamp"), and wrong uses get a grumble from Mara instead of silence.
- **Dialogue bar, inventory strip, progress dots.** Every scene shows a painted scene with a character, three or more usable hotspots, a dialogue line, and an inventory strip — two objects in it from the opening exchange.
- **Sounds, synthesised live.** Clicks, pickups and the beacon fanfare are made with the Web Audio API. No audio files, no network, no downloads.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Mouse to walk and use · click an inventory item to hold it, then click the room to use it · `1`–`4` select inventory slots · `Esc` puts an item away.

## Files

- `game/` — the playable game as static files (`index.html` + ES modules under `game/src/`, one job per file: `config`, `world`, `dialogue`, `inventory`, `render`, `input`, `audio`, `shots`, `main`)
- `screenshots/` — 4 real renders of the game's own code: opening, lamp lit, chest open, beacon lit
- `main.ts` — the entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's library, unchanged
- `shots.json` — the four screenshot scenes (`?shot=start|play|puzzle|end`)

## License

MIT — see [LICENSE](LICENSE).
