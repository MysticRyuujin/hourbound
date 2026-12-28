# Task: second pass on the soundtrack (Muse)

You own only src/audio.js, tools/audio_*.mjs, docs/AUDIO_DONE.md, art/out/audio/. The engine and the API are good: keep the API of `Audio`, `TRACKS`, `parseTrack`, `renderTrack`, `SFX_IDS`.
Problem: the melodies were made by a generator from phrase templates. They wander in near-constant eighth notes and have no hook. Players remember JRPG music by its tunes. Replace the generated tunes by HAND-WRITTEN ones. Do not generate notes with a random or template algorithm. You are the composer.

Requirements
- Write each tune in a readable score (note names with lengths, for example `A4:3 B4:1 C5:4 | ...`, 16th-note resolution available) in tools/audio_score.mjs, with chord symbols per bar, a real bass line, and a harmony voice that is a counter-melody or a characteristic arpeggio. A small converter may write the compact form into src/audio.js. Change the compact format if needed (16th steps, or per-note durations). Whole file at most 60 KB.
- Each melody needs a clear 2-bar motif with a recognisable RHYTHM (mix of long and short notes, dotted figures, pickups, rests to breathe), which is stated, repeated or sequenced, varied, and answered. 8-bar periods with a half cadence then a full cadence. A contrasting B section in another register or key area. One climax note per section. Mostly steps, with a few expressive leaps that resolve by step in the opposite direction.
- Style per track as in docs/AUDIO.md. Battle and boss: strong syncopated bass riff in 16ths, minor key, chromatic approach notes, energetic drum pattern with fills each 4 or 8 bars. Fiend: 7/8 or 4/4 with odd accents, menacing ostinato. Final: intro, theme, breakdown with the clock motif alone over ticking, then return with full drums. Overworld: wide leaps (fifths and octaves), marching snare, lonely but brave. Town: gentle lilt. Title: lyrical, starts sparse, opens up. Odile: a lullaby in 3/4 on the clock motif. Ending: the lullaby in major, growing to full voices.
- The 5-note clock motif must be audible as the actual head of the tune in title, odile, final and ending.
- Shorten the jingles: victory about 3.5 s of fanfare then a soft vamp up to 7 s, hour about 5 s, levelup and fanfare_item about 1.5 to 2 s, inn about 4 s.
- 100% original. Compare your hooks with famous game themes that you know, and change them if they come close.
- Then listen the only way you can: print each melody as a piano-roll or contour, criticise it honestly as a composer would, and revise at least once per track. Re-run and extend the verification script, and render the WAVs again.
Finish by updating docs/AUDIO_DONE.md with one line per track that describes its hook.
