# Task: monsters, bosses, battle backdrops (Codex)

Read docs/DESIGN.md first. You own only: art/raw/monsters/, art/out/monsters/, art/out/backdrops/, tools/art_monsters.py. Do not touch other files. Others work in this folder at the same time.

Use your image generation tool for source art on flat pure magenta (#FF00FF), then a Python script (run with `uv run --with pillow --with numpy`) to key, trim, SNAP TO THE NATIVE PIXEL GRID, downscale, and quantise. The generated art has large fake pixels: detect that grid and sample it, or ask for art at the right coarse density, so that the result is crisp and readable, not mush. Remove all magenta fringe. View your results (contact sheet, 4x zoom, on dark background) and redo bad ones. Quality matters: this is what judges see most.

To save time you may generate sheets of several monsters per image (for example 2x2), if each one stays good.

Output: `art/out/monsters/<id>.png`: indexed PNG, transparent background, at most 15 colours + transparent, trimmed to content, no larger than the size class box. Monsters face RIGHT (the party stands at the right side of the screen). No ground shadows, no text.
Size boxes (w x h max): S 48x48, M 64x64, L 88x88, B 128x120. Fill most of the box.
Optimise the PNGs (strip metadata; zopfli if you can get it). Target: 0.5 to 2.5 KB each, B up to 5 KB.

S: slime (translucent jelly with a brass gear inside), imp (small horned trickster with a stolen pocket watch), rat (big rat with a clock-key tail), wolf, bat, skeleton (with rusty sword), crab, cobra, spider, wisp (ghost flame with a face), fungus (walking poison mushroom), bandit (hooded, two daggers), toad (warty swamp toad), scorpion, pirate (cutlass, bandana), piranha (flying fin-fish)
M: ghoul (rotting undead), ogre (club), harpy, lizardman (spear), cultist (robed mage with a clock-face mask), armor (haunted empty plate armour), mummy (wrapped in clock tape), shark (bipedal shark warrior), golem (stone), cockatrice, wraith (hooded spectre with scythe hand), treant (evil tree), minotaur (axe), worm (giant sand maw), sentry (brass clockwork soldier), eye (floating eye with dial iris), salamander (fire lizard), yeti
L: wyvern, giant (frost/stone giant with maul), hydra (three heads), juggernaut (huge brass clockwork war machine), sphinx, elemental (raging fire elemental), chimera, dragon (classic red dragon)
B: corvane (fallen knight captain in black-and-brass plate with a greatsword and torn crimson cape; tragic, noble), brinejaw (pirate captain with a mechanical shark jaw), bogmaw (gigantic bog plant/toad maw), rimewarden (ice colossus with a frozen clock in the chest), hourwyrm (ancient serpentine dragon coiled around a sundial), mourne (Fiend of Dusk: skeletal queen in a mourning veil, candles, violet), solgarr (Fiend of Noon: lion-drake with a blazing sun disc mane), thalassa (Fiend of Dawn: drowned siren-leviathan with coral crown and tentacles, pink dawn light), nyxathor (Fiend of Midnight: black clockwork star-dragon, with constellations in its wings), odile (elegant elderly master clockmaker in a brass-and-indigo gown, floating, with a giant clock-hand staff; sorrowful), thirteenth (final form: Odile fused with a colossal broken clock, thirteen numerals, many clock-hand arms, angelic and terrible)

Backdrops: `art/out/backdrops/<id>.png`: 320x112, opaque, indexed, at most 32 colours, no dither noise (it compresses badly), low contrast and fairly dark so monsters read well on top; the lower 40% is a plain ground plane. At most 9 KB each.
ids: plains, forest, desert, sea (ship deck in the foreground, waves), marsh, snow, cave, crypt, volcano, ice, sunken (underwater temple), orrery (brass sky observatory with stars), castle (stone hall), void (final: shattered clock faces in indigo space)

Finish with a contact sheet at art/out/monsters_sheet.png, and docs/ART_MONSTERS_DONE.md listing sizes in bytes and any weak sprites.
