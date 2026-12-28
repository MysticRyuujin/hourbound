# HOURBOUND world art

The 21 indexed PNGs in `art/out/world/` use **147,311 bytes** of the **260,000-byte** budget.

[Second-pass contact sheet](../art/raw/world/world2-contact.png) · [ImageGen source prompts](../art/raw/world/imagegen-prompts.md)

| File | Dimensions in pixels | Bytes |
| --- | ---: | ---: |
| `chars.png` | 96 × 512 | 18,064 |
| `battlers.png` | 168 × 384 | 30,090 |
| `overworld.png` | 416 × 16 | 5,890 |
| `portraits.png` | 576 × 48 | 18,061 |
| `town.png` | 672 × 16 | 4,801 |
| `dun_cave.png` | 192 × 16 | 2,509 |
| `dun_crypt.png` | 192 × 16 | 2,479 |
| `dun_volcano.png` | 192 × 16 | 2,513 |
| `dun_ice.png` | 192 × 16 | 2,579 |
| `dun_sunken.png` | 192 × 16 | 2,508 |
| `dun_orrery.png` | 192 × 16 | 2,045 |
| `dun_castle.png` | 192 × 16 | 2,382 |
| `dun_marsh.png` | 192 × 16 | 2,510 |
| `sites.png` | 512 × 32 | 9,831 |
| `objects.png` | 192 × 16 | 789 |
| `weapons.png` | 216 × 24 | 748 |
| `icons.png` | 144 × 8 | 441 |
| `vehicles.png` | 240 × 24 | 956 |
| `title.png` | 320 × 240 | 22,377 |
| `ending.png` | 320 × 160 | 14,471 |
| `logo.png` | 240 × 48 | 1,267 |
| **Total** | | **147,311** |

## Added cells

- Map rows 30 and 31 contain the rat courier and ghost Corvane.
- Portrait cells 10 and 11 contain the rat courier and Foreman Grubb.
- Overworld cell 20 contains the channel boulders. Cells 21 through 25 add mountain, forest, snowy mountain, volcano rock, and pine variants.

## Build and verification

The second pass uses built-in ImageGen sources. The atlas tool removes the chroma background, samples the native grid, and reduces the palette. Native pixel edits restore small details and keep the channel boulders visible between the banks.

Rebuild the revised sheets and validate all game sheets.

```sh
uv run --with pillow --with numpy tools/art_world2.py
uv run --with pillow --with numpy tools/art_world.py validate
```

Add `--before /path/to/first-pass review` to the second-pass tool to create 4× comparisons and 12×8 terrain patches. It saves previews to `hourbound-world2-review` in the system temporary directory.

- Compared the revised sheets with the first pass at 4×. Inspected mixed terrain variants in 12×8 patches.
- Checked atlas dimensions, indexed palettes, transparency, animation frames, and shared terrain edges. Checked battle pose baselines and the one-pixel walking bob.
- Rebuilt all 21 game PNGs in a temporary workspace and compared them byte for byte.
- Ran `node test/world.mjs` and `node test/balance.mjs`.
- Built the game in a temporary workspace. The result uses 631,766 bytes of the 1,048,576-byte limit.
- Checked party selection, town, canal, snow terrain, all eight dungeon themes, and battle in a sandboxed browser. The browser reported no errors.

## Known limits

- Large stretches of mountains still show the 16-pixel repeat.
- The field renderer uses one side step frame per direction. It alternates the front and back steps by mirroring them.
- Foreman Grubb has a portrait in the atlas. The current dialogue lookup has no entry for that portrait.
