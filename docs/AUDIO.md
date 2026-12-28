# Task: chiptune audio engine, soundtrack, SFX (Muse)

Read docs/DESIGN.md first. You own only: src/audio.js, tools/audio_*.mjs, docs/AUDIO_DONE.md, art/out/audio/. Do not touch other files. Others work in this folder at the same time.

Write `src/audio.js`, a plain ES module without dependencies:
```js
export const Audio = {
  unlock(),            // call inside a user gesture: create/resume the AudioContext. Must never throw.
  music(id),           // start a looping track; no-op if it is already playing; null stops with a short fade
  jingle(id, cb),      // play a one-shot track, then resume the previous music, then call cb
  sfx(id),
  setVolume(music01, sfx01),
  suspend(), resume()  // tab hidden/visible
}
export const TRACKS   // the data, for tests
export function renderTrack(id, sampleRate) // optional offline helper for tests
```
All calls must be safe no-ops if Web Audio is missing or not unlocked yet; music(id) before unlock must start after unlock.
Schedule with a lookahead timer (AudioContext clock), no drift, no clicks, seamless loops.

Sound: an 8/16-bit hybrid: 2 pulse voices with duty options (PeriodicWave), a triangle/soft bass, a third pad or arpeggio voice, noise drums, plus vibrato, envelopes, echo (short feedback delay). A master compressor/limiter prevents clipping. The mix must be pleasant at low volume, never harsh: low-pass the pulses gently.
Music data: a compact text format (MML-like strings or tracker patterns). Target: whole file at most 45 KB unminified.

100% original compositions. No quotes or near-copies of Final Fantasy, Dragon Quest or other works. Real melodies with phrases, development, harmonic movement, bass lines and counter-melodies: AABA or longer forms, at least 16 bars (32 for title, overworld, battle, town). Not random notes, not only arpeggios. Leitmotif: a 5-note "clock" motif that recurs in the title, Odile's theme, the final boss and the ending.

Tracks (ids): title (wistful, 3/4 allowed), prologue (sparse music box), overworld (adventurous but lonely), overworld2 (hopeful fuller version, after the Hours return), town (warm), castle (stately), shop (light, short), dungeon (tense cave), crypt (slow, eerie), volcano (driving), ice (glassy), sunken (dreamy), orrery (mechanical, ticking), ship (rolling 6/8), airship (soaring), battle (fast, urgent), boss (heavy), fiend (epic), odile (sad motif), final (long, dramatic, several sections), gameover (short, loops softly), ending (long, resolves the clock motif in a major key).
Jingles: victory (fanfare then short vamp, original), levelup, inn (sleep), fanfare_item (key item), hour (an Hour is restored: big bell swell).
SFX: cursor, confirm, cancel, error, text (very soft tick), step_stairs, door, chest, hit, crit, miss, hurt, enemy_die, boss_die, fire, ice, bolt, wind, quake, holy, dark, heal, buff, debuff, poison, revive, flee, encounter (battle transition swoosh), save, buy, bell, ship_horn, boom.

Verify: write a Node script that parses all tracks, asserts that each channel in a track has equal length, asserts that notes are in range, prints the duration, and checks consonance (flag strong beats where melody and bass clash). Render several tracks offline to WAV (a simple software synth in Node is fine) into art/out/audio, and measure peak and RMS. Use Node 26. Finish with docs/AUDIO_DONE.md: summary, size, known weak points.
