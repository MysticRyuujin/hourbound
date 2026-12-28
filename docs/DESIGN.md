# HOURBOUND: design contract

A complete, original, turn-based JRPG in the tradition of 1987 console RPGs. Entry for 1mbgame.com.

## Hard constraints
- Shipped output: one `dist/index.html`, less than 1,048,576 bytes. Offline. No requests, no libraries.
- Runs inside `<iframe sandbox="allow-scripts allow-pointer-lock">`: opaque origin, localStorage throws, `connect-src 'none'`.
- All images are embedded as data URIs. Audio is synthesised with Web Audio.
- 100% ORIGINAL IP, MIT licence. No Final Fantasy names, monsters, music quotes, or sprite copies.
- Internal canvas 320x240, 16x16 tiles, crisp pixels. Keyboard, gamepad and touch.

## Premise
The world of Aevum was turned by four Hours: Dawn, Noon, Dusk, Midnight. One evening the sun stopped.
A pale stillness covers the world. Four strangers arrive, each with a stopped watch.
Clockwright ODILE sends them to win back the Hours from four Fiends. Twist: Odile stopped time herself, to save
her daughter WREN from dying at midnight. She needs all four Hours to forge a Thirteenth Hour that never ends.
Captain CORVANE, the first "villain", had kidnapped her to stop her.
Tone: melancholy, warm, a little wry.

## Palette mood
Deep indigo shadows, brass/gold highlights, teal midtones. Rich 16-bit console look, dark 1px outlines, light from upper left.
Clockwork motif (gears, dials, pendulums, brass) recurs, most of all in bosses.
