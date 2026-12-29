# Hourbound

A complete old-school role-playing game in one HTML file under 1 MiB.
It is an entry for the [1 MB Game](https://www.1mbgame.com/) contest.

The sun has stopped. Choose four travellers from six classes and win back the
four lost Hours. Each Hour that you restore joins a dial that changes every
battle round, for your party and for your foes. Once per battle, the Stopped
Watch takes back a whole round. The Knight can cover allies, the Rogue can
steal, and the Monk can focus for a stronger blow. A hard journey is available
at the start.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Arrow keys or WASD, Shift to run | Pad, or tap a place |
| Confirm, talk | Z, Enter or Space | A |
| Cancel | X or Esc | B |
| Menu | M, C or Tab | MENU |

Gamepads also work. The game page blocks browser storage, so Save
gives you a short letter in ratspeak. Paste it at the title to continue.

## Build

You need Node.js, Bun, ImageMagick and `zip`.

```sh
node tools/pack.mjs
```

This command writes `dist/index.html` and `dist/hourbound.zip`. It stops if
the game is over 1 MiB or contains an external URL.

## How it fits

- The world and dungeons come from a small map and a seeded generator.
- One sprite makes many monsters, towns and dungeons through palette swaps.
- All music and sound come from note data and a synthesiser in the code.
- Images have small palettes and are stored as lossless WebP.

## Tests

`node test/world.mjs` and `node test/maps.mjs` check the maps.
`node test/rules.mjs` checks battle rules and save letters.
`node test/balance.mjs` and `node test/zones.mjs` simulate battles.
`node test/play.mjs <output folder> 0,1,3,4` plays the whole game with the given
classes. Add `hard` for hard mode. `test/input.mjs` checks gamepad and focus
behaviour. `test/ui.mjs` captures the menus and
the touch layouts. `test/feedback.mjs` and `test/scenes.mjs` check targeting,
popups and story scenes. `test/serve.mjs` and `test/play.sh` let you play the
game as text: see `test/PLAY.md`.

The browser tests need Node 22 or later and an installed Chrome, Chromium, Brave
or Edge. `BROWSER_BIN` selects another program file. They run `dist/index.html`.
`SRC=1` runs the files in `src` without a build.
`PW=<folder with playwright-core>` uses Playwright and bun, and puts the game in
a sandboxed iframe. With `PW`, `ENGINE=webkit` or `ENGINE=firefox` selects
another engine. `maps.mjs` and `rules.mjs` need a build first.

## Licence

MIT. See `LICENSE`.
