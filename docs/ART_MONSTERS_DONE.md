# Battle art delivery

The 53 monster sprites and 14 backdrops use 184,492 bytes in total.
The [contact sheet](../art/out/monsters_sheet.png) shows sprites at 4× on a dark background.

## Build

```sh
uv run --with pillow --with numpy --with zopfli tools/art_monsters.py
```

The built-in image generator used the roster and scene descriptions from [the brief](ART_MONSTERS.md).
Sprite prompts specified right-facing poses, pure magenta, hard pixel steps, indigo outlines, and upper-left light.
Backdrop prompts specified muted scenery above a plain ground plane.
Additional prompts asked for clearer weapon and watch silhouettes, a key at the rat’s tail tip, and upright poses for Odile and Thirteenth.
The script keys the source color, samples the pixel grid, and draws all thirteen dial numerals at native resolution.

## Visual review

- The bat’s face and the spider’s legs have the lowest contrast on dark stages.
- The rat’s key and tail remain visible at native size. Its 464-byte PNG is below the 500-byte target.
- Thirteenth’s fine clock hands overlap the figure at native size. The dial has thirteen distinct numerals.

All PNGs pass the dimension, palette, alpha, metadata, and maximum byte checks.

## Monster sprites

| Class | ID | Width × height in pixels | PNG bytes |
| --- | --- | ---: | ---: |
| S | `slime` | 48 × 33 | 719 |
| S | `imp` | 48 × 43 | 858 |
| S | `rat` | 48 × 19 | 464 |
| S | `wolf` | 48 × 38 | 819 |
| S | `bat` | 48 × 40 | 710 |
| S | `skeleton` | 48 × 45 | 711 |
| S | `crab` | 48 × 37 | 847 |
| S | `cobra` | 47 × 48 | 896 |
| S | `spider` | 48 × 40 | 790 |
| S | `wisp` | 48 × 46 | 890 |
| S | `fungus` | 48 × 47 | 921 |
| S | `bandit` | 48 × 39 | 757 |
| S | `toad` | 48 × 42 | 984 |
| S | `scorpion` | 48 × 45 | 843 |
| S | `pirate` | 48 × 38 | 757 |
| S | `piranha` | 48 × 44 | 801 |
| M | `ghoul` | 63 × 64 | 1,376 |
| M | `ogre` | 64 × 61 | 1,546 |
| M | `harpy` | 62 × 64 | 1,454 |
| M | `lizardman` | 63 × 60 | 1,174 |
| M | `cultist` | 64 × 62 | 1,496 |
| M | `armor` | 63 × 64 | 1,352 |
| M | `mummy` | 63 × 64 | 1,500 |
| M | `shark` | 64 × 54 | 1,186 |
| M | `golem` | 64 × 64 | 1,594 |
| M | `cockatrice` | 63 × 64 | 1,546 |
| M | `wraith` | 62 × 64 | 1,445 |
| M | `treant` | 64 × 63 | 1,570 |
| M | `minotaur` | 64 × 60 | 1,502 |
| M | `worm` | 64 × 62 | 1,641 |
| M | `sentry` | 62 × 62 | 1,185 |
| M | `eye` | 61 × 64 | 1,354 |
| M | `salamander` | 64 × 48 | 1,127 |
| M | `yeti` | 64 × 62 | 1,664 |
| L | `wyvern` | 88 × 84 | 2,342 |
| L | `giant` | 88 × 80 | 2,488 |
| L | `hydra` | 88 × 82 | 2,483 |
| L | `juggernaut` | 88 × 77 | 2,394 |
| L | `sphinx` | 88 × 82 | 2,469 |
| L | `elemental` | 88 × 84 | 2,443 |
| L | `chimera` | 88 × 82 | 2,379 |
| L | `dragon` | 88 × 80 | 2,495 |
| B | `corvane` | 128 × 101 | 3,621 |
| B | `brinejaw` | 128 × 116 | 4,327 |
| B | `bogmaw` | 126 × 120 | 4,997 |
| B | `rimewarden` | 123 × 120 | 4,616 |
| B | `hourwyrm` | 121 × 120 | 4,962 |
| B | `mourne` | 122 × 120 | 4,505 |
| B | `solgarr` | 121 × 120 | 4,886 |
| B | `thalassa` | 122 × 120 | 4,919 |
| B | `nyxathor` | 128 × 78 | 3,407 |
| B | `odile` | 55 × 120 | 1,949 |
| B | `thirteenth` | 79 × 120 | 3,066 |

## Battle backdrops

Each backdrop measures 320 × 112 pixels.

| ID | PNG bytes |
| --- | ---: |
| `plains` | 4,772 |
| `forest` | 6,173 |
| `desert` | 5,297 |
| `sea` | 5,347 |
| `marsh` | 6,665 |
| `snow` | 6,884 |
| `cave` | 5,477 |
| `crypt` | 6,288 |
| `volcano` | 4,367 |
| `ice` | 5,191 |
| `sunken` | 5,170 |
| `orrery` | 6,653 |
| `castle` | 6,451 |
| `void` | 6,530 |

The contact sheet uses 779,737 bytes.
