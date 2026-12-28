# Audio: done (second pass)

## Summary

`src/audio.js` keeps the same API: `Audio`, `TRACKS`, `SFX_IDS`,
`parseTrack(id)`, `trackInfo(id)` and `renderTrack(id, sampleRate)`.
Calls stay safe no-ops without Web Audio. Scheduling, voices, echo,
compressor and SFX are unchanged from the first pass.

The music is new. Every tune is hand-written as a readable score in
`tools/audio_score.mjs`: note names with 16th-note durations
(for example `F#4:4 E4:2 D4:6`), one chord symbol per bar, and separate
lead, bass, harmony and drum lines per section. The old template
generator (`tools/audio_compose.mjs`) is deleted.
`tools/audio_build.mjs` only expands the written notes onto the
tracker grid and encodes them into the `TRACKS` block. It composes
nothing. Run `node tools/audio_build.mjs` to rebuild `src/audio.js`.

Format change: each track now carries `grid` (steps per beat, 2 or 4).
Battle, boss, volcano, orrery and final use 16th steps for syncopated
bass riffs and ticking. Fiend uses `spb: 14` for 7/8. All other tracks
stay on eighth steps. `parseTrack` and `trackInfo` report `grid`.

Forms: 8-bar sections with a half cadence at bar 4 and a full cadence
at bar 8. Title, overworld, battle, town and ending run 32 bars.
Overworld2, boss and fiend run 24. Final runs 48 bars as
Intro, Theme, Break, Theme2, Climax, Theme2: the clock motif alone
over ticking in Intro and Break, full drums in Theme, Theme2 and
Climax. Each section has one climax note. The verified script checks
that the section maximum occurs once.

The clock motif is five notes: tonic, fifth above, third above,
supertonic, tonic (`0, 7, third, 2, 0`). It heads title, odile, final
(intro, theme, breakdown and return) and ending. Verified from the
parsed tracks: `title 0,7,4,2,0`, `odile 0,7,3,2,0`,
`final 0,7,3,2,0`, `ending 0,7,4,2,0`.

## Hooks, one line per track

- title: clock motif D-A-F#-E-D in bar 1, falling Bm answer, one B4 climax, B section lifts to E5.
- prologue: sparse music-box sighs over rests and long minor bass sustains.
- overworld: G-B-A-G-E cascade in bar 1, leap to one C5 in bar 3, marching snare.
- overworld2: the overworld tune in fuller dress (walking bass, arpeggio harmony), new B section to E5.
- town: rocking C-major quarters that climb to one E5 in bar 6, gentle lilt.
- castle: square march quarters rising bar by bar to one F#5 in bar 6.
- shop: bouncing eighth-note roll F-A-F-A-Bb with a cheeky drop to Bb3.
- dungeon: held E, a silence, then a low B stab over pedal bass.
- crypt: long D sigh, fifth leap to Bb resolved by step, octave leap to F5 in B.
- volcano: dotted-eighth drive in bar 1, silence gap in bar 3, 16th-note bass riff.
- ice: high Bb-D figure, long falling F in bar 2, one F5 climax in bar 6.
- sunken: rocking A-C-B waltz in A dorian, rising line to E5.
- orrery: staccato tick figure A-B-A-G over ticking 16ths and a pulsing bass.
- ship: rolling G-B-D wave in six eighth notes, E5 climax in B.
- airship: long Bb-D climb and held notes, F5 climax in A and G5 in B.
- battle: dotted D-F-A drive, chromatic G# push in bar 4, drum fills, A5 climax in B.
- boss: stomping C-Eb-G riff, Eb5 climax in bar 6 and G5 in B.
- fiend: 7/8 menacing ostinato grouped 2+2+3, climbing lines to F5 and Ab5.
- odile: the clock motif as a slow 3/4 lullaby, A-E-C-B-A, one F5 climax.
- final: four short ticks settling on a long C, motif alone over ticking, full theme returns, G5 climax.
- gameover: two-bar sighs A-E and F-C in 2/4 with a soft E-major lift.
- ending: the lullaby in D major at slow pace, sparse first statement growing to full voices, G5 lift in B.
- victory (jingle): 3.5 s of D-major fanfare, then a drumless soft vamp to 7 s.
- levelup (jingle): one bar of C-E-G-E sparkle, 1.8 s.
- inn (jingle): two bars of long F-major sleep notes, 4.0 s.
- fanfare_item (jingle): one bar of G-B-D-G fanfare, 1.9 s.
- hour (jingle): two bars of swelling D-major bell tones, 5.0 s.

## Revision pass

`tools/audio_verify.mjs` prints every lead melody as a contour
(note names with 16th durations per bar). I read those contours as a
composer and revised each track at least once before the shapes were
accepted. The revision types, with the tracks they touched:

- Strong-beat chord tones: first drafts put 9ths, 11ths and
  major 7ths on downbeats and half bars in title, prologue,
  overworld, town, castle, shop, dungeon, crypt, ice, sunken, ship,
  odile, battle, fiend, final, gameover, ending and victory.
  Each flagged note now sits on a chord tone, or the bass beat under
  it moved to the root. Onset clashes are now zero in all 27 tracks.
- One climax per section: repeated maxima were removed in prologue B
  (second D5 lowered), volcano A (early C5 lowered), orrery A
  (tick-figure C5s lowered to the bar 6 C5), final Intro (later G4s
  replaced) and final Break (second D5 replaced).
- Leaps that run on: notes after an octave or fifth leap now turn
  back in crypt, castle, battle, orrery, odile and final. The motif
  fifth itself turns back by a third, as written.
- Rhythm variety: title, overworld, ice, sunken, ship, airship and
  odile first used only two note lengths. Each gained a dotted or
  long note (dotted-quarter and dotted-half figures) so phrases
  breathe.
- Sounding clashes: held notes crossing a strong beat clashed in
  title, dungeon, sunken, ship, fiend, odile, final and airship.
  Rhythms or bass beats were adjusted per bar. The sounding report
  is now zero.
- Sunken and ship bass patterns changed from root-fifth-octave to
  root-octave-fifth so held lead notes sit on chord roots at the
  waltz midpoint.

## Verification

Run `node tools/audio_build.mjs`, then `node tools/audio_verify.mjs`
(Node 26). The verify script parses every track and asserts: equal
channel lengths, whole bars, note ranges, bar minimums (32 for
title, overworld, battle, town; 16 for other music), bass downbeat
root equals the written chord for every bar, zero strong-beat onset
clashes, the clock motif contour in its four tracks, 16th grid on
battle, boss, volcano, final and orrery, 14 steps per bar in fiend,
the final form with tick-only drums and silent harmony in Intro and
Break, jingle durations (victory 6.96 s with a 3.48 s fanfare half,
hour 5.00 s, levelup 1.82 s, fanfare_item 1.90 s, inn 4.00 s),
rhythm variety, leap turn-back, and one climax note per section.
It calls the full `Audio` API with no Web Audio present, renders
every track offline and measures peak and RMS, and writes WAV files
for title, overworld, town, battle, volcano, odile, final, ending,
victory and hour into `art/out/audio/` plus `metrics.json` for all
27 tracks. Final result: `ALL CHECKS PASSED`. Peaks are 0.41 to
0.68 and RMS values are 0.16 to 0.21. No file clips.

A fake-`AudioContext` probe also passed: music queued before unlock
starts after unlock, the scheduler emits voices on the 16th grid
(battle), in 7/8 (fiend), and a jingle finishes its callback and
resumes the previous music. Probes live in `/tmp`, not in the repo.

## Size

`src/audio.js` is 48,759 bytes unminified (limit 60,000).
`tools/audio_score.mjs` holds the readable scores and is not shipped.

## Known weak points

- A sections repeat exactly in AABA loops. The score uses repeat
  signs in effect: one written section, expanded by the converter.
  Overworld2 reuses the overworld A melody on purpose, as the
  fuller later version of the same tune.
- Harmony arpeggios in battle, boss, volcano and final repeat one
  bar pattern per chord. That is idiomatic for riff tracks, but
  the counter-voice there is less melodic than in the calm tracks.
- `renderTrack` is an offline approximation of the Web Audio
  voices. It has no vibrato figure and uses a simpler filter.
- Gameover still loops at 22.9 s. It is soft and sparse, but not
  truly short.
- The Web Audio path was exercised with a fake context in Node,
  not by listening in a real browser. Browser listening checks
  are still unverified.
