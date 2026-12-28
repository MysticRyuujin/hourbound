// Hand-written scores for HOURBOUND. One object per track.
// Notation: note names with duration in 16th notes, e.g. F#4:4 A4:2 R:4 | ...
// R = rest. Bars are separated by |. chords gives one chord symbol per bar.
// drum gives one character per grid step (grid 2 = eighths, grid 4 = 16ths):
// k kick, s snare, h hat, t tick, o open hat, . rest.
// Every note below was written out by hand for this soundtrack.
// The clock motif is five notes: tonic, fifth above, third above,
// supertonic, tonic (semitones 0, 7, third, 2, 0). It heads the title,
// odile, final and ending tunes.
export const SCORE = {
  // D major, 3/4. Lyrical waltz that opens up in B.
  // Hook: motif up-down in bar 1, then a falling answer in bar 2.
  title: {
    bpm: 92, beats: 3, duty: 0.25, echo: 0.22, form: ['A', 'A', 'B', 'A'],
    sections: {
      A: {
        chords: 'D | Bm | G | A | D | Em | A | D',
        lead: 'D4:2 A4:2 F#4:4 E4:2 D4:2 | F#4:4 E4:2 D4:2 B3:4 | D4:2 E4:2 G4:4 B4:4 | A4:4 G4:2 F#4:2 E4:4 | F#4:2 E4:2 D4:2 F#4:2 A4:4 | E4:2 G4:2 E4:2 G4:2 E4:4 | C#4:2 E4:2 A4:4 G4:2 F#4:2 | F#4:2 E4:2 D4:6 E4:2',
        bass: 'D2:4 D3:4 A2:4 | B1:4 B2:4 F#2:4 | G2:4 G3:4 D3:4 | A2:4 A3:4 E3:4 | D2:4 A2:4 D3:4 | E2:4 E3:4 B2:4 | A2:4 C#3:4 E3:4 | D2:4 D3:4 A2:4',
        harm: 'A3:4 F#3:4 E3:4 | F#3:4 E3:4 D3:4 | D3:4 E3:4 G3:4 | E3:8 C#3:4 | F#3:4 A3:4 F#3:4 | G3:4 F#3:4 E3:4 | E3:4 C#3:4 A3:4 | A3:8 F#3:4',
        drum: 'k.h.k. | k.h.k. | k.h.k. | k.h.k. | k.h.k. | k.h.k. | k.h.k. | kshs.h',
      },
      B: {
        chords: 'Em | C | G | D | Em | C | Am | B',
        lead: 'E4:4 G4:2 B4:2 A4:2 G4:2 | A4:2 G4:2 E4:2 G4:2 C5:4 | B4:2 A4:2 G4:2 A4:2 B4:4 | A4:4 F#4:2 D4:2 E4:2 D4:2 | E4:2 F#4:2 G4:4 A4:2 B4:2 | C5:2 D5:2 E5:4 D5:2 C5:2 | A4:2 B4:2 C5:4 B4:2 A4:2 | B4:4 A#4:2 F#4:2 D#4:4',
        bass: 'E2:4 E3:4 B2:4 | C2:4 C3:4 G2:4 | G2:4 D3:4 G2:4 | D2:4 D3:4 A2:4 | E2:4 B2:4 E3:4 | C2:4 G2:4 C3:4 | A2:4 A3:4 E3:4 | B1:4 B2:4 F#2:4',
        harm: 'G3:4 B3:4 A3:4 | E3:4 G3:4 C4:4 | D4:4 B3:4 A3:4 | F#3:4 A3:4 D4:4 | B3:4 A3:4 G3:4 | G3:4 A3:4 B3:4 | C4:4 B3:4 A3:4 | F#3:4 D#3:4 B3:4',
        drum: 'k.h.s. | k.h.s. | k.h.s. | k.h.s. | k.h.s. | k.h.s. | k.h.s. | kshskh',
      },
    },
  },
  // A minor, 4/4, slow. Sparse music box over long bass sustains.
  // Hook: two-note sigh figures over rests in bar 1-2.
  prologue: {
    bpm: 58, beats: 4, duty: 0.125, echo: 0.3, harmWave: 'tri', form: ['A', 'B'],
    sections: {
      A: {
        chords: 'Am | F | Am | E | Am | F | G | Am',
        lead: 'A4:8 R:4 E4:4 | F4:8 A4:4 G4:4 | E4:4 A4:4 C5:4 B4:4 | B4:8 G#4:4 E4:4 | A4:4 B4:4 C5:4 E4:4 | F4:4 A4:4 C5:4 A4:4 | B4:4 D5:4 B4:4 G4:4 | C5:4 B4:4 A4:4 R:4',
        bass: 'A2:8 E3:8 | F2:8 C3:8 | A2:8 E3:8 | E2:8 B2:8 | A2:8 E3:8 | F2:8 C3:8 | G2:8 D3:8 | A2:16',
        harm: 'E4:8 C4:8 | A3:8 F3:8 | C4:8 E4:8 | B3:8 G#3:8 | E4:8 C4:8 | C4:8 A3:8 | D4:8 B3:8 | E4:16',
        drum: '........ | ........ | ........ | ........ | ........ | ........ | ........ | ........',
      },
      B: {
        chords: 'Am | Bb | F | E | Am | Dm | E | Am',
        lead: 'E4:12 A4:4 | Bb4:4 D5:4 A4:4 F4:4 | A4:4 C5:4 A4:4 F4:4 | E4:4 G#4:4 B4:4 G#4:4 | A4:4 E4:4 C5:4 B4:4 | A4:4 B4:4 C5:4 A4:4 | E4:4 G#4:4 B4:4 A4:4 | A4:12 R:4',
        bass: 'A2:16 | Bb2:8 F3:8 | F2:8 C3:8 | E2:8 B2:8 | A2:8 E3:8 | D2:8 A2:8 | E2:8 B2:8 | A2:16',
        harm: 'C4:8 A3:8 | D4:8 Bb3:8 | F3:8 A3:8 | G#3:8 E4:8 | C4:8 A3:8 | A3:8 F3:8 | B3:8 E4:8 | C4:16',
        drum: '........ | ........ | ........ | ........ | ........ | ........ | ........ | ........',
      },
    },
  },
  // G major, 4/4. Adventurous but lonely. Wide leaps, marching snare.
  // Hook: fifth leap and cascade down in bar 1, leap to C in bar 3.
  overworld: {
    bpm: 112, beats: 4, echo: 0.18, form: ['A', 'A', 'B', 'A'],
    sections: {
      A: {
        chords: 'G | Em | C | D | G | Em | D | G',
        lead: 'G4:2 B4:2 A4:2 G4:2 E4:4 G4:4 | E4:2 G4:2 B4:4 G4:4 A4:2 G4:2 | C5:4 B4:2 A4:2 G4:4 E4:4 | F#4:4 A4:4 F#4:4 E4:4 | G4:2 B4:2 G4:2 A4:2 B4:4 A4:4 | B4:4 A4:2 G4:2 E4:4 G4:4 | A4:2 F#4:2 D4:2 F#4:2 A4:4 B4:4 | G4:6 A4:2 B4:4 G4:4',
        bass: 'G2:4 D3:4 G2:4 B2:4 | E2:4 B2:4 E3:4 G2:4 | C2:4 G2:4 C3:4 E3:4 | D2:4 A2:4 D3:4 F#2:4 | G2:4 B2:4 D3:4 G2:4 | E2:4 G2:4 E2:4 B2:4 | D2:4 F#2:4 A2:4 D3:4 | G2:4 D3:4 B2:4 G2:4',
        harm: 'B3:4 G3:4 E3:4 G3:4 | G3:4 E3:4 D3:4 E3:4 | E3:4 G3:4 C4:4 E4:4 | F#3:4 A3:4 D4:4 A3:4 | D4:4 B3:4 G3:4 B3:4 | B3:4 G3:4 E3:4 G3:4 | A3:4 F#3:4 D3:4 F#3:4 | G3:4 B3:4 D4:4 G3:4',
        drum: 'k.h.s.h. | k.h.s.h. | k.h.s.h. | k.h.s.h. | k.h.s.h. | k.h.s.h. | k.h.s.h. | kskskosh',
      },
      B: {
        chords: 'Em | C | G | D | Em | C | Am | B',
        lead: 'E4:4 B4:4 G4:4 E4:4 | G4:4 A4:2 B4:2 C5:2 D5:2 E5:4 | D5:4 B4:4 G4:4 E4:4 | F#4:4 E4:4 D4:4 F#4:4 | E4:2 G4:2 B4:4 C5:4 B4:2 A4:2 | A4:4 G4:2 F4:2 E4:4 G4:4 | E4:4 A4:4 C5:4 B4:2 A4:2 | B4:4 A#4:4 F#4:4 B4:4',
        bass: 'E2:4 E3:4 B2:4 E3:4 | C2:4 G2:4 C3:4 E3:4 | G2:4 D3:4 G2:4 B2:4 | D2:4 A2:4 D3:4 F#2:4 | E2:4 G2:4 E2:4 B2:4 | C2:4 E3:4 G2:4 C3:4 | A2:4 E3:4 A2:4 C3:4 | B1:4 F#2:4 B2:4 F#2:4',
        harm: 'G3:4 E3:4 B3:4 A3:4 | E3:4 G3:4 C4:4 E4:4 | D4:4 B3:4 G3:4 B3:4 | A3:4 F#3:4 D3:4 F#3:4 | B3:4 A3:4 G3:4 E3:4 | A3:4 F4:4 E3:4 G3:4 | C4:4 A3:4 E3:4 A3:4 | F#3:4 D#3:4 B3:4 F#3:4',
        drum: 'k.h.s.h. | k.h.s.h. | k.h.s.h. | k.h.s.os | k.h.s.h. | k.h.s.h. | k.h.s.h. | kskskosh',
      },
    },
  },
  // G major, 4/4. The overworld tune in fuller dress after the Hours return:
  // same A melody, walking bass, arpeggio harmony, driving drums, new B.
  overworld2: {
    bpm: 118, beats: 4, echo: 0.14, form: ['A', 'B', 'A'],
    sections: {
      A: {
        chords: 'G | Em | C | D | G | Em | D | G',
        lead: 'G4:2 B4:2 A4:2 G4:2 E4:4 G4:4 | E4:2 G4:2 B4:4 G4:4 A4:2 G4:2 | C5:4 B4:2 A4:2 G4:4 E4:4 | F#4:4 A4:4 F#4:4 E4:4 | G4:2 B4:2 G4:2 A4:2 B4:4 A4:4 | B4:4 A4:2 G4:2 E4:4 G4:4 | A4:2 F#4:2 D4:2 F#4:2 A4:4 B4:4 | G4:4 A4:4 B4:4 G4:4',
        bass: 'G2:4 B2:4 G3:4 D3:4 | E2:4 G2:4 E3:4 B2:4 | C2:4 E2:4 C3:4 G2:4 | D2:4 F#2:4 D3:4 A2:4 | G2:4 B2:4 G3:4 D3:4 | E2:4 G2:4 E3:4 B2:4 | D2:4 F#2:4 D3:4 A2:4 | G2:4 B2:4 G3:4 G2:4',
        harm: 'G3:2 B3:2 D4:2 B3:2 G3:2 B3:2 D4:2 B3:2 | E3:2 G3:2 B3:2 G3:2 E3:2 G3:2 B3:2 G3:2 | C3:2 E3:2 G3:2 E3:2 C3:2 E3:2 G3:2 E3:2 | D3:2 F#3:2 A3:2 F#3:2 D3:2 F#3:2 A3:2 F#3:2 | G3:2 B3:2 D4:2 B3:2 G3:2 B3:2 D4:2 B3:2 | E3:2 G3:2 B3:2 G3:2 E3:2 G3:2 B3:2 G3:2 | D3:2 F#3:2 A3:2 F#3:2 D3:2 F#3:2 A3:2 F#3:2 | G3:2 B3:2 D4:2 B3:2 G3:2 B3:2 D4:2 B3:2',
        drum: 'khshkhsh | khshkhsh | khshkhsh | khshkhsh | khshkhsh | khshkhsh | khshkhsh | khshkhso',
      },
      B: {
        chords: 'G | C | D | G | Em | C | D | G',
        lead: 'B4:4 A4:4 B4:4 D5:4 | C5:4 D5:4 E5:4 D5:4 | D5:4 C#5:4 B4:4 A4:4 | B4:4 A4:4 G4:4 E4:4 | E4:2 G4:2 B4:4 G4:4 A4:2 G4:2 | G4:4 F4:2 E4:2 G4:4 A4:4 | A4:4 B4:4 A4:4 F#4:4 | G4:8 B4:4 G4:4',
        bass: 'G2:4 B2:4 G3:4 D3:4 | C2:4 E2:4 C3:4 G2:4 | D2:4 F#2:4 D3:4 A2:4 | G2:4 B2:4 G3:4 D3:4 | E2:4 G2:4 E3:4 B2:4 | C2:4 E2:4 C3:4 G2:4 | D2:4 F#2:4 D3:4 A2:4 | G2:4 B2:4 G3:4 G2:4',
        harm: 'D4:4 B3:4 G3:4 B3:4 | G3:4 C4:4 E4:4 C4:4 | F#3:4 A3:4 D4:4 A3:4 | B3:4 G3:4 D4:4 B3:4 | G3:4 B3:4 E4:4 B3:4 | E3:4 G3:4 C4:4 G3:4 | A3:4 F#3:4 D3:4 F#3:4 | D4:4 B3:4 G3:4 B3:4',
        drum: 'khshkhsh | khshkhsh | khshkhsh | khshkhso | khshkhsh | khshkhsh | khshkhsh | khshkhso',
      },
    },
  },
  // C major, 4/4. Warm town tune with a gentle lilt.
  // Hook: rocking quarters in bar 1, answer that climbs to E5 in bar 6.
  town: {
    bpm: 92, beats: 4, echo: 0.16, form: ['A', 'A', 'B', 'A'],
    sections: {
      A: {
        chords: 'C | Am | F | G | C | Em | F | C',
        lead: 'E4:4 G4:4 C5:4 B4:4 | A4:4 C5:4 A4:4 E4:4 | F4:4 A4:4 F4:4 E4:4 | G4:4 B4:4 D5:4 B4:4 | C5:4 B4:4 A4:4 G4:4 | B4:4 D5:4 E5:4 D5:4 | D5:4 C5:4 A4:4 F4:4 | E4:2 G4:2 C5:4 G4:4 E4:4',
        bass: 'C2:4 G2:4 C3:4 E3:4 | A2:4 E3:4 A2:4 C3:4 | F2:4 C3:4 F2:4 A2:4 | G2:4 D3:4 G2:4 B2:4 | C2:4 G2:4 C3:4 E3:4 | E2:4 B2:4 E3:4 G2:4 | F2:4 A2:4 C3:4 F2:4 | C2:4 G2:4 C3:4 E3:4',
        harm: 'G3:4 E3:4 C3:4 E3:4 | E3:4 A3:4 C4:4 A3:4 | A3:4 F3:4 C3:4 F3:4 | B3:4 G3:4 D3:4 B3:4 | G3:4 C4:4 E4:4 C4:4 | G3:4 B3:4 E4:4 B3:4 | A3:4 C4:4 F4:4 A3:4 | G3:4 E3:4 C3:4 E3:4',
        drum: 'k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.hs',
      },
      B: {
        chords: 'F | C | Em | Am | F | G | C | G',
        lead: 'F4:4 A4:4 C5:4 A4:4 | G4:4 E4:4 G4:4 B4:4 | B4:4 A4:2 G4:2 E4:4 G4:4 | A4:8 E4:4 A4:4 | A4:4 C5:4 D5:4 C5:4 | G4:4 B4:4 D5:4 F#5:4 | E5:4 D5:4 C5:4 B4:4 | G4:8 B4:4 G4:4',
        bass: 'F2:4 C3:4 F2:4 A2:4 | C2:4 G2:4 C3:4 E3:4 | E2:4 B2:4 E3:4 G2:4 | A2:4 E3:4 A2:4 C3:4 | F2:4 A2:4 F2:4 C3:4 | G2:4 B2:4 D3:4 G2:4 | C2:4 G2:4 C3:4 E3:4 | G2:4 D3:4 G2:4 B2:4',
        harm: 'A3:4 F3:4 C3:4 F3:4 | E3:4 G3:4 C4:4 G3:4 | G3:4 E3:4 B3:4 G3:4 | C4:4 A3:4 E3:4 A3:4 | F3:4 A3:4 C4:4 A3:4 | B3:4 D4:4 G4:4 D4:4 | C4:4 E4:4 G4:4 E4:4 | D3:4 B3:4 G3:4 B3:4',
        drum: 'k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.hs',
      },
    },
  },
  // D major, 4/4. Stately castle march.
  // Hook: square quarters rising bar by bar to F#5 in bar 6.
  castle: {
    bpm: 84, beats: 4, echo: 0.12, form: ['A', 'B'],
    sections: {
      A: {
        chords: 'D | G | D | A | D | G | A | D',
        lead: 'D4:4 F#4:4 A4:4 F#4:4 | G4:4 B4:4 D5:4 B4:4 | A4:4 F#4:4 D4:4 F#4:4 | E4:4 C#4:4 E4:4 A4:4 | A4:4 D5:4 B4:4 A4:4 | B4:4 D5:4 B4:4 F#5:4 | E5:4 D5:4 C#5:4 B4:4 | A4:4 F#4:4 D4:8',
        bass: 'D2:4 A2:4 D3:4 F#2:4 | G2:4 D3:4 G2:4 B2:4 | D2:4 F#2:4 D3:4 F#2:4 | A2:4 E3:4 A2:4 C#3:4 | D2:4 A2:4 D3:4 F#2:4 | G2:4 B2:4 D3:4 G2:4 | A2:4 E3:4 A2:4 C#3:4 | D2:4 A2:4 D3:4 A2:4',
        harm: 'F#3:4 A3:4 D4:4 A3:4 | B3:4 G3:4 D3:4 B3:4 | F#3:4 A3:4 D4:4 F#3:4 | C#3:4 E3:4 A3:4 E3:4 | F#3:4 D4:4 B3:4 A3:4 | D4:4 B3:4 G3:4 B3:4 | C#4:4 A3:4 E3:4 B3:4 | A3:4 F#3:4 D3:4 F#3:4',
        drum: 'k.s.k.s. | k.s.k.s. | k.s.k.s. | k.s.k.sh | k.s.k.s. | k.s.k.s. | k.s.k.s. | k.s.k.s.',
      },
      B: {
        chords: 'Bm | G | Em | A | Bm | F#m | A | D',
        lead: 'B3:4 F#4:4 D4:4 D4:4 | G4:4 D5:4 B4:4 G4:4 | E4:4 G4:4 B4:4 A4:4 | E4:4 F#4:2 E4:2 C#4:4 A3:4 | B3:4 D4:4 F#4:4 B4:4 | A4:4 C#5:4 F#5:4 E5:4 | E5:4 C#5:4 A4:4 E4:4 | F#4:4 A4:4 D4:8',
        bass: 'B1:4 F#2:4 B2:4 D3:4 | G2:4 D3:4 G2:4 B2:4 | E2:4 B2:4 E3:4 G2:4 | A2:4 E3:4 C#3:4 A2:4 | B1:4 F#2:4 B2:4 D3:4 | F#2:4 C#3:4 F#2:4 A2:4 | A2:4 E3:4 A2:4 C#3:4 | D2:4 A2:4 D3:4 D2:4',
        harm: 'D3:4 F#3:4 B3:4 F#3:4 | B3:4 G3:4 D3:4 B3:4 | G3:4 E3:4 B3:4 A3:4 | F#3:4 E3:4 C#3:4 E3:4 | D3:4 F#3:4 B3:4 D4:4 | C#4:4 A3:4 F#3:4 A3:4 | A3:4 C#4:4 E4:4 A3:4 | A3:4 F#3:4 D3:4 A3:4',
        drum: 'k.s.k.s. | k.s.k.s. | k.s.k.s. | k.s.k.sh | k.s.k.s. | k.s.k.s. | k.s.k.s. | k.s.k.s.',
      },
    },
  },
  // F major, 4/4, brisk. Light shop tune that bounces in eighths.
  // Hook: bouncing eighth-note roll in bar 1, cheeky drop in bar 2.
  shop: {
    bpm: 134, beats: 4, echo: 0.1, form: ['A', 'B'],
    sections: {
      A: {
        chords: 'F | Bb | F | C | F | Bb | Gm | C',
        lead: 'F4:2 A4:2 F4:4 A4:2 Bb4:2 A4:2 G4:2 | Bb4:4 A4:2 G4:2 F4:4 D4:4 | F4:2 G4:2 A4:2 Bb4:2 C5:4 A4:4 | G4:4 E4:4 C4:4 E4:4 | F4:2 A4:2 F4:4 A4:4 Bb4:4 | Bb4:4 G4:2 F4:2 D4:4 Bb3:4 | D4:4 Bb3:4 D4:4 G4:4 | E4:4 G4:4 E4:4 C4:4',
        bass: 'F2:4 C3:4 F2:4 A2:4 | Bb2:4 F3:4 Bb2:4 D3:4 | F2:4 A2:4 C3:4 F2:4 | C2:4 G2:4 C3:4 E3:4 | F2:4 C3:4 F2:4 A2:4 | Bb2:4 D3:4 Bb2:4 F2:4 | G2:4 D3:4 Bb2:4 G2:4 | C2:4 G2:4 C3:4 E3:4',
        harm: 'C3:2 F3:2 A3:2 C4:2 A3:2 F3:2 A3:2 C4:2 | D3:2 Bb3:2 F3:2 D3:2 Bb3:2 F3:2 D3:2 Bb3:2 | A3:2 C4:2 F4:2 A3:2 C4:2 A3:2 F3:2 A3:2 | E3:2 G3:2 C4:2 E3:2 G3:2 E3:2 C3:2 E3:2 | F3:2 A3:2 C4:2 A3:2 F3:2 A3:2 C4:2 A3:2 | F3:2 D3:2 Bb3:2 F3:2 D3:2 Bb3:2 F3:2 D3:2 | Bb3:2 D4:2 G3:2 Bb3:2 D4:2 Bb3:2 G3:2 Bb3:2 | G3:2 E3:2 C3:2 G3:2 E3:2 G3:2 C4:2 G3:2',
        drum: 'k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h.',
      },
      B: {
        chords: 'Bb | F | Gm | C | Bb | Dm | Gm | F',
        lead: 'D4:4 F4:4 Bb4:4 A4:4 | C5:4 A4:4 F4:4 A4:4 | G4:4 Bb4:4 D5:4 Bb4:4 | A4:4 G4:4 E4:4 G4:4 | Bb4:4 A4:4 G4:4 Bb4:4 | F4:4 A4:4 F4:4 D4:4 | Bb4:4 A4:2 G4:2 F4:4 G4:4 | A4:4 F4:4 C4:8',
        bass: 'Bb2:4 D3:4 Bb2:4 F2:4 | F2:4 C3:4 F2:4 A2:4 | G2:4 D3:4 G2:4 Bb2:4 | C2:4 G2:4 C3:4 E3:4 | Bb2:4 F3:4 Bb2:4 D3:4 | D2:4 A2:4 D3:4 F2:4 | G2:4 Bb2:4 D3:4 G2:4 | F2:4 C3:4 F2:4 C3:4',
        harm: 'F3:2 Bb3:2 D4:2 Bb3:2 F3:2 Bb3:2 D4:2 Bb3:2 | A3:2 C4:2 F4:2 C4:2 A3:2 F3:2 A3:2 C4:2 | Bb3:2 D4:2 G4:2 D4:2 Bb3:2 G3:2 Bb3:2 D4:2 | G3:2 E3:2 C3:2 G3:2 E3:2 C4:2 E3:2 G3:2 | D3:2 Bb3:2 F3:2 Bb3:2 D4:2 Bb3:2 F3:2 Bb3:2 | F3:2 A3:2 D4:2 A3:2 F3:2 A3:2 D3:2 F3:2 | D4:2 Bb3:2 G3:2 D3:2 Bb3:2 G3:2 F3:2 G3:2 | F3:2 A3:2 C4:2 A3:2 F3:2 C3:2 F3:2 C3:2',
        drum: 'k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h.',
      },
    },
  },
  // E minor, 4/4. Tense cave music with long pedal bass notes.
  // Hook: held E, silence, then a low B stab in bar 1.
  dungeon: {
    bpm: 88, beats: 4, echo: 0.26, form: ['A', 'B'],
    sections: {
      A: {
        chords: 'Em | C | Em | B | Em | Am | B | Em',
        lead: 'E4:8 R:4 B3:4 | C4:4 E4:4 G4:4 E4:4 | E4:2 F#4:2 G4:2 A4:2 G4:4 E4:4 | F#4:4 D#4:4 F#4:4 B4:4 | G4:4 E4:4 G4:4 F#4:4 | A4:4 C5:8 B4:4 | D#4:4 F#4:4 B4:4 F#4:4 | E4:8 G4:4 E4:4',
        bass: 'E2:16 | C2:8 G2:8 | E2:16 | B1:8 F#2:8 | E2:16 | A2:8 E3:8 | B1:8 B2:8 | E2:16',
        harm: 'G3:8 B3:8 | E3:8 C3:8 | B3:8 G3:8 | D#3:8 B2:4 F#3:4 | G3:8 E3:8 | C4:8 A3:8 | F#3:8 D#3:8 | G3:16',
        drum: 'k....... | k....... | k....... | k....... | k....... | k....... | k....... | k.......',
      },
      B: {
        chords: 'Em | G | Am | B | C | D | B | Em',
        lead: 'B4:4 A4:4 G4:4 E4:4 | D4:4 G4:4 B4:4 A4:4 | A4:4 E4:4 C5:4 B4:4 | F#4:4 B4:4 G#4:4 F#4:4 | E4:4 G4:4 G4:4 B4:4 | A4:4 E5:8 C#5:4 | B4:4 F#4:4 D#4:4 F#4:4 | E4:8 B3:4 E4:4',
        bass: 'E2:16 | G2:8 D3:8 | A2:8 E3:8 | B1:8 B2:8 | C2:8 G2:8 | D2:8 A2:8 | B1:8 F#2:8 | E2:16',
        harm: 'G3:8 E3:8 | B3:8 G3:8 | C4:8 A3:8 | G#3:8 B3:8 | C4:8 E3:8 | F#3:8 A3:8 | D#3:8 F#3:8 | G3:16',
        drum: 'k....... | k.h..... | k....... | k....... | k....... | k.h..... | k....... | k.......',
      },
    },
  },
  // D minor, 4/4, very slow. Eerie crypt music, triangle harmony.
  // Hook: long D sigh, then a fifth leap to Bb in bar 2.
  crypt: {
    bpm: 56, beats: 4, echo: 0.3, harmWave: 'tri', form: ['A', 'B'],
    sections: {
      A: {
        chords: 'Dm | Dm | Bb | A | Dm | Gm | A | Dm',
        lead: 'D4:12 A3:4 | D4:8 Bb4:4 A4:4 | Bb4:4 A4:4 Bb4:4 D5:4 | C#5:4 B4:4 A4:4 G4:4 | A4:4 F4:4 D4:4 F#4:4 | Bb4:4 A4:4 G4:4 F4:4 | E4:4 A4:4 C#5:4 B4:4 | A4:4 F4:4 D4:8',
        bass: 'D2:16 | D2:16 | Bb1:16 | A1:16 | D2:16 | G1:16 | A1:16 | D2:16',
        harm: 'A3:16 | F3:16 | D3:8 Bb3:8 | E3:8 C#3:8 | F3:16 | Bb2:4 D3:4 G3:8 | C#3:8 E3:8 | A3:16',
        drum: '........ | ........ | ........ | ........ | ........ | ........ | ........ | ........',
      },
      B: {
        chords: 'Dm | Bb | Gm | A | Dm | C | Bb | A',
        lead: 'F4:4 A4:4 D5:4 C5:4 | Bb4:4 D5:4 Bb4:4 F4:4 | G4:4 Bb4:4 D5:4 Eb5:4 | C#5:4 B4:4 A4:4 E4:4 | F4:4 A4:4 F4:4 F5:4 | E5:4 D5:4 C5:4 Bb4:4 | Bb4:8 D5:4 C5:4 | F#4:4 A4:4 C#4:4 E4:4',
        bass: 'D2:16 | Bb1:16 | G1:16 | A1:16 | D2:16 | C2:16 | Bb1:16 | A1:16',
        harm: 'A3:8 F3:8 | D3:8 Bb2:4 F3:4 | G3:8 D3:8 | E3:8 A3:8 | C4:8 A3:8 | G3:8 E3:8 | Bb3:8 A3:8 | C#3:8 E3:8',
        drum: '........ | ........ | ........ | ........ | ........ | ........ | ........ | ........',
      },
    },
  },
  // E minor, 4/4, fast. Driving volcano music on a 16th-note bass riff.
  // Hook: dotted-eighth drive in bar 1, silence gap in bar 3.
  volcano: {
    bpm: 142, beats: 4, grid: 4, echo: 0.12, form: ['A', 'B'],
    sections: {
      A: {
        chords: 'Em | C | Em | B | Em | Am | B | Em',
        lead: 'E4:3 F#4:1 G4:8 F#4:2 E4:2 | G4:4 B4:2 A4:2 G4:4 E4:4 | E4:4 R:2 G4:2 B4:4 A4:4 | F#4:6 D#4:2 F#4:4 B4:4 | B4:4 A4:4 G4:2 F#4:2 E4:4 | A4:8 C5:4 B4:4 | B4:4 A#4:2 G#4:2 F#4:4 D#4:4 | E4:4 G4:4 E4:4 B3:4',
        bass: 'E2:2 E2:1 R:1 E2:2 R:2 E3:1 G2:1 E2:2 B2:2 E2:2 | C2:2 C2:1 R:1 C2:2 R:2 C3:1 E2:1 C2:2 G2:2 C2:2 | E2:2 E2:1 R:1 E2:2 R:2 E3:1 G2:1 E2:2 B2:2 E2:2 | B1:2 B1:1 R:1 B1:2 R:2 B2:1 D#2:1 B1:2 F#2:2 G#2:2 | E2:2 E2:1 R:1 E2:2 R:2 E3:1 G2:1 E2:2 B2:2 E2:2 | A2:2 A2:1 R:1 A2:2 R:2 A3:1 C3:1 A2:2 E3:2 A2:2 | B1:2 B1:1 R:1 B1:2 R:2 B2:1 D#2:1 B1:2 F#2:2 A#2:2 | E2:2 E2:1 R:1 E2:2 R:2 E3:1 G2:1 E2:2 B2:2 E2:2',
        harm: 'E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 G3:1 | C3:1 E3:1 G3:1 C4:1 G3:1 E3:1 C3:1 E3:1 G3:1 C4:1 G3:1 E3:1 C3:1 E3:1 G3:1 E3:1 | E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 G3:1 | F#3:1 B3:1 D#4:1 B3:1 F#3:1 B3:1 D#4:1 B3:1 F#3:1 B3:1 D#4:1 B3:1 F#3:1 B3:1 D#4:1 B3:1 | E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 G3:1 | A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 E4:1 C4:1 | F#3:1 B3:1 D#4:1 B3:1 F#3:1 B3:1 D#4:1 B3:1 F#3:1 B3:1 D#4:1 B3:1 F#3:1 B3:1 D#4:1 B3:1 | E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 G3:1',
        drum: 'khshkhshkhshkhsh | khshkhshkhshkhsh | khshkhshkhshkhsh | khshkhshkhshkhso | khshkhshkhshkhsh | khshkhshkhshkhsh | khshkhshkhshkhsh | khshkhshkhskhsoh',
      },
      B: {
        chords: 'Em | G | C | D | Em | Am | B | Em',
        lead: 'E4:2 B4:2 A4:4 G4:4 F#4:4 | G4:4 B4:4 D5:4 B4:4 | C5:4 B4:4 A4:4 G4:4 | A4:4 F#4:4 D4:4 F#4:4 | E4:4 G4:4 B4:4 E5:4 | C5:12 A4:4 | B4:4 F#4:4 D#4:4 F#4:4 | E4:12 B3:4',
        bass: 'E2:2 E2:1 R:1 E2:2 R:2 E3:1 G2:1 E2:2 B2:2 E2:2 | G2:2 G2:1 R:1 G2:2 R:2 G3:1 B2:1 G2:2 D3:2 G2:2 | C2:2 C2:1 R:1 C2:2 R:2 C3:1 E2:1 C2:2 G2:2 C2:2 | D2:2 D2:1 R:1 D2:2 R:2 D3:1 F#2:1 D2:2 A2:2 D2:2 | E2:2 E2:1 R:1 E2:2 R:2 E3:1 G2:1 E2:2 B2:2 E2:2 | A2:2 A2:1 R:1 A2:2 R:2 A3:1 C3:1 A2:2 E3:2 A2:2 | B1:2 B1:1 R:1 B1:2 R:2 B2:1 D#2:1 B1:2 F#2:2 B1:2 | E2:2 E2:1 R:1 E2:2 R:2 E3:1 G2:1 E2:2 B2:2 E2:2',
        harm: 'E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 G3:1 | G3:1 B3:1 D4:1 B3:1 G3:1 B3:1 D4:1 B3:1 G3:1 B3:1 D4:1 B3:1 G3:1 B3:1 D4:1 B3:1 | C3:1 E3:1 G3:1 C4:1 G3:1 E3:1 C3:1 E3:1 G3:1 C4:1 G3:1 E3:1 C3:1 E3:1 G3:1 E3:1 | D3:1 F#3:1 A3:1 D4:1 A3:1 F#3:1 D3:1 F#3:1 A3:1 D4:1 A3:1 F#3:1 D3:1 F#3:1 A3:1 F#3:1 | E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 G3:1 | A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 E4:1 C4:1 A3:1 C4:1 E4:1 C4:1 | F#3:1 B3:1 D#4:1 B3:1 F#3:1 B3:1 D#4:1 B3:1 F#3:1 B3:1 D#4:1 B3:1 F#3:1 B3:1 D#4:1 B3:1 | E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 E4:1 B3:1 G3:1 E3:1 G3:1 B3:1 G3:1',
        drum: 'khshkhshkhshkhsh | khshkhshkhshkhsh | khshkhshkhshkhsh | khshkhshkhshkhso | khshkhshkhshkhsh | khshkhshkhshkhsh | khshkhshkhshkhsh | khshkhshkhskhsoh',
      },
    },
  },
  // Bb major, 4/4. Glassy ice music, triangle harmony voice.
  // Hook: high Bb-D figure, then a long fall in bar 2.
  ice: {
    bpm: 74, beats: 4, echo: 0.28, harmWave: 'tri', form: ['A', 'B'],
    sections: {
      A: {
        chords: 'Bb | Bb | Gm | F | Bb | Eb | F | Bb',
        lead: 'Bb4:4 D5:4 Bb4:4 F4:4 | F4:12 R:4 | G4:4 Bb4:4 D5:4 Bb4:4 | A4:4 C5:4 A4:4 F4:4 | D5:4 Bb4:4 F4:4 Bb4:4 | Eb4:4 G4:4 Bb4:4 F5:4 | C5:4 D5:4 C5:4 Bb4:4 | F4:4 Bb4:4 D5:4 Bb4:4',
        bass: 'Bb1:8 Bb2:8 | Bb2:16 | G2:8 D3:8 | F2:8 C3:8 | Bb2:8 F3:8 | Eb2:8 Bb2:8 | F2:8 C3:8 | Bb2:16',
        harm: 'F4:8 D4:8 | A3:16 | D4:8 Bb3:8 | C4:8 A3:8 | F3:8 D4:8 | Bb3:8 G3:8 | C4:8 A3:8 | D4:16',
        drum: 'k.h.k.h. | ........ | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h.',
      },
      B: {
        chords: 'Gm | Eb | Bb | F | Gm | Cm | F | Bb',
        lead: 'G4:8 D5:4 Bb4:4 | Eb4:4 G4:4 Bb4:4 G4:4 | F4:4 Bb4:4 D5:4 Bb4:4 | C5:4 A4:4 E4:4 A4:4 | Bb4:8 G4:4 Bb4:4 | C5:4 Eb5:4 G5:4 F5:4 | C5:4 D5:4 C5:4 A4:4 | Bb4:8 F4:4 Bb4:4',
        bass: 'G2:8 D3:8 | Eb2:8 Bb2:8 | Bb2:8 F3:8 | F2:8 C3:8 | G1:8 G2:8 | C2:8 G2:8 | F2:8 C3:8 | Bb2:16',
        harm: 'D4:16 | G3:8 Bb3:8 | D4:8 F3:8 | A3:8 C4:8 | Bb3:8 G3:8 | Eb4:8 C4:8 | A3:8 F3:8 | D4:16',
        drum: 'k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h.',
      },
    },
  },
  // A dorian, 3/4. Dreamy sunken music, triangle harmony voice.
  // Hook: rocking bar 1, then a rising line to D5 in bar 3.
  sunken: {
    bpm: 70, beats: 3, echo: 0.3, harmWave: 'tri', form: ['A', 'B'],
    sections: {
      A: {
        chords: 'Am | F | G | Em | Am | F | G | Am',
        lead: 'A4:6 C5:4 B4:2 | A4:4 G4:2 F4:2 E4:4 | G4:2 B4:2 D5:4 C5:2 B4:2 | G4:4 B4:2 G4:2 E4:2 F#4:2 | A4:2 F#4:2 E4:4 D4:2 C4:2 | F4:2 A4:2 C5:4 E5:2 D5:2 | B4:2 A4:2 G4:4 B4:4 | E4:2 A4:2 C5:4 A4:4',
        bass: 'A2:4 A3:4 E3:4 | F2:4 F3:4 C3:4 | G2:4 G3:4 D3:4 | E2:4 E3:4 B2:4 | A2:4 A3:4 E3:4 | F2:4 F3:4 C3:4 | G2:4 G3:4 D3:4 | A2:4 A3:4 E3:4',
        harm: 'E4:4 A3:4 C4:4 | F3:4 A3:4 C4:4 | B3:4 G3:4 D4:4 | G3:4 E3:4 B3:4 | E3:4 D4:4 C4:4 | A3:4 F3:4 C4:4 | B3:4 G3:4 D4:4 | C4:4 A3:4 E4:4',
        drum: 'k.h.s. | k.h.s. | k.h.s. | k.h.s. | k.h.s. | k.h.s. | k.h.s. | k.h.s.',
      },
      B: {
        chords: 'F | Am | G | Em | Dm | F | Em | Am',
        lead: 'F4:4 A4:4 C5:4 | A4:2 G4:2 E4:2 A4:2 E4:4 | G4:4 A4:2 B4:2 D5:4 | C5:4 B4:2 G4:2 E4:4 | F4:4 A4:4 Bb4:4 | A4:2 C5:2 F5:4 E5:2 D5:2 | C5:4 B4:2 G4:2 E4:4 | E4:2 A4:2 C5:4 A4:4',
        bass: 'F2:4 F3:4 C3:4 | A2:4 A3:4 E3:4 | G2:4 G3:4 D3:4 | E2:4 E3:4 B2:4 | D2:4 D3:4 A2:4 | F2:4 F3:4 C3:4 | E2:4 E3:4 B2:4 | A2:4 A3:4 E3:4',
        harm: 'C4:4 F3:4 A3:4 | E3:4 A3:4 G3:4 | B3:4 D4:4 G3:4 | A3:4 G3:4 E3:4 | F3:4 A3:4 Bb3:4 | F3:4 A3:4 C4:4 | G3:4 B3:4 E4:4 | A3:4 C4:4 E4:4',
        drum: 'k.h.s. | k.h.s. | k.h.s. | k.h.s. | k.h.s. | k.h.s. | k.h.s. | k.h.s.',
      },
    },
  },
  // A minor, 4/4, brisk. Mechanical orrery music with ticking 16ths.
  // Hook: staccato tick figure in bar 1, snapping answer in bar 2.
  orrery: {
    bpm: 122, beats: 4, grid: 4, echo: 0.08, form: ['A', 'B'],
    sections: {
      A: {
        chords: 'Am | Am | F | E | Am | Dm | E | Am',
        lead: 'A4:1 B4:1 A4:1 G4:1 A4:4 F4:4 E4:4 | E4:3 F4:1 G4:4 A4:4 B4:4 | A4:4 G4:4 F4:4 E4:4 | B4:4 G#4:4 E4:4 G#4:4 | A4:3 G4:1 B4:4 A4:4 E4:4 | D4:4 F4:4 A4:4 C5:4 | B4:4 A4:4 G#4:4 E4:4 | A4:8 F4:4 E4:4',
        bass: 'A2:1 A2:1 A2:1 A2:1 A2:4 A3:4 A2:4 | A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 | F2:2 F2:2 F2:2 F2:2 F2:2 F2:2 F2:2 F2:2 | E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 | A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 | D2:2 D2:2 D2:2 D2:2 D2:2 D2:2 D2:2 D2:2 | E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 | A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 A2:2',
        harm: 'E3:2 G3:2 A3:2 C4:2 A3:2 G3:2 E3:2 G3:2 | C4:2 B3:2 A3:2 G3:2 F3:2 G3:2 A3:2 B3:2 | F3:2 A3:2 C4:2 A3:2 F3:2 A3:2 C4:2 A3:2 | B3:2 G#3:2 E3:2 G#3:2 B3:2 G#3:2 E3:2 G#3:2 | C4:2 A3:2 E3:2 A3:2 C4:2 A3:2 E3:2 A3:2 | F3:2 A3:2 D3:2 F3:2 A3:2 D4:2 A3:2 F3:2 | G#3:2 B3:2 E4:2 B3:2 G#3:2 B3:2 E3:2 G#3:2 | A3:2 C4:2 E4:2 C4:2 A3:2 F3:2 E3:2 A3:2',
        drum: 'ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt',
      },
      B: {
        chords: 'Am | F | Dm | E | F | G | E | Am',
        lead: 'E4:4 A4:4 C5:4 B4:4 | A4:4 G4:4 F4:4 E4:4 | F4:4 A4:4 D5:4 C5:4 | B4:4 G#4:4 B4:4 A4:4 | C5:4 A4:4 F4:4 A4:4 | B4:4 D5:4 E5:4 D5:4 | B4:4 D5:4 B4:4 G4:4 | A4:12 E4:4',
        bass: 'A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 | F2:2 F2:2 F2:2 F2:2 F2:2 F2:2 F2:2 F2:2 | D2:2 D2:2 D2:2 D2:2 D2:2 D2:2 D2:2 D2:2 | E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 | F2:2 F2:2 F2:2 F2:2 F2:2 F2:2 F2:2 F2:2 | G2:2 G2:2 G2:2 G2:2 G2:2 G2:2 G2:2 G2:2 | E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 E2:2 | A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 A2:2 A2:2',
        harm: 'C4:2 A3:2 E3:2 A3:2 C4:2 A3:2 E3:2 A3:2 | A3:2 F3:2 C3:2 F3:2 A3:2 F3:2 C4:2 F3:2 | A3:2 F3:2 D3:2 F3:2 A3:2 C4:2 A3:2 F3:2 | B3:2 G#3:2 E3:2 G#3:2 B3:2 G#3:2 E3:2 G#3:2 | F3:2 A3:2 C4:2 A3:2 F3:2 A3:2 C4:2 A3:2 | D4:2 B3:2 G3:2 B3:2 D4:2 B3:2 G3:2 B3:2 | B3:2 G#3:2 E3:2 G#3:2 B3:2 G#3:2 E4:2 B3:2 | E3:2 A3:2 C4:2 A3:2 E3:2 A3:2 C4:2 A3:2',
        drum: 'ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt | ktttttttkttttttt',
      },
    },
  },
  // G major, 3/4. Rolling ship music in six eighth-note groups.
  // Hook: rolling G-B-D wave in bar 1, dip and climb in bar 2.
  ship: {
    bpm: 98, beats: 3, echo: 0.18, form: ['A', 'B'],
    sections: {
      A: {
        chords: 'G | C | G | D | G | Em | D | G',
        lead: 'G4:2 B4:2 D5:4 B4:2 A4:2 | G4:2 A4:2 B4:2 C5:4 B4:2 | B4:2 A4:2 G4:4 E4:2 G4:2 | F#4:4 E4:2 D4:2 F#4:2 A4:2 | B4:2 A4:2 G4:2 E4:2 G4:2 B4:2 | E4:6 G4:2 B4:2 G4:2 | A4:2 F#4:2 E4:2 F#4:2 A4:4 | B4:4 A4:2 G4:2 B4:2 G4:2',
        bass: 'G2:4 G3:4 D3:4 | C2:4 C3:4 G2:4 | G2:4 G3:4 D3:4 | D2:4 D3:4 A2:4 | G2:4 G3:4 D3:4 | E2:4 E3:4 B2:4 | D2:4 D3:4 A2:4 | G2:4 G3:4 D3:4',
        harm: 'B3:4 G3:4 D4:4 | E3:4 G3:4 C4:4 | D4:4 B3:4 G3:4 | A3:4 F#3:4 D3:4 | G3:4 B3:4 D4:4 | B3:4 G3:4 E3:4 | F#3:4 A3:4 D4:4 | B3:4 G3:4 D4:4',
        drum: 'k.hkh. | k.hkh. | k.hkh. | k.hkh. | k.hkh. | k.hkh. | k.hkh. | k.hkh.',
      },
      B: {
        chords: 'Em | Am | C | D | Em | C | D | G',
        lead: 'E4:2 G4:2 B4:2 G4:2 A4:2 E4:2 | A4:2 C5:2 B4:2 A4:2 G4:2 E4:2 | G4:2 A4:2 C5:4 B4:2 A4:2 | A4:2 F#4:2 E4:2 F#4:2 D4:4 | E4:2 F#4:2 G4:2 B4:4 G4:2 | C5:2 D5:2 E5:4 D5:2 C5:2 | B4:2 A4:2 F#4:2 A4:2 B4:4 | B4:2 A4:2 G4:4 E4:2 G4:2',
        bass: 'E2:4 E3:4 B2:4 | A2:4 A3:4 E3:4 | C2:4 C3:4 G2:4 | D2:4 D3:4 A2:4 | E2:4 E3:4 B2:4 | C2:4 C3:4 G2:4 | D2:4 D3:4 A2:4 | G2:4 G3:4 D3:4',
        harm: 'B3:4 G3:4 E3:4 | C4:4 A3:4 E3:4 | E3:4 G3:4 C4:4 | F#3:4 A3:4 D4:4 | G3:4 B3:4 E4:4 | E3:4 G3:4 C4:4 | A3:4 F#3:4 B3:4 | G3:4 B3:4 D4:4',
        drum: 'k.hkh. | k.hkh. | k.hkh. | k.hkh. | k.hkh. | k.hkh. | k.hkh. | k.hkh.',
      },
    },
  },
  // Bb major, 4/4. Soaring airship music with long held notes.
  // Hook: long Bb-D climb in bar 1, held Bb in bar 8.
  airship: {
    bpm: 106, beats: 4, echo: 0.24, form: ['A', 'B'],
    sections: {
      A: {
        chords: 'Bb | Gm | Eb | F | Bb | Gm | F | Bb',
        lead: 'Bb4:4 F4:4 Bb4:4 D5:4 | D5:4 C5:4 Bb4:4 A4:4 | G4:4 Bb4:4 Eb5:4 D5:4 | C5:4 A4:4 F4:4 A4:4 | Bb4:4 D5:4 Bb4:4 F4:4 | Bb4:4 D5:4 Bb4:4 F5:4 | C5:4 D5:4 C5:4 A4:4 | Bb4:12 D5:4',
        bass: 'Bb2:4 F3:4 Bb2:4 D3:4 | G2:4 D3:4 G2:4 Bb2:4 | Eb2:4 Bb2:4 Eb3:4 G2:4 | F2:4 C3:4 F2:4 A2:4 | Bb2:4 D3:4 Bb2:4 F2:4 | G2:4 Bb2:4 D3:4 G2:4 | F2:4 A2:4 C3:4 F2:4 | Bb2:8 Bb3:4 Bb2:4',
        harm: 'D3:8 F3:8 | Bb3:8 G3:8 | G3:8 Eb3:8 | A3:8 C4:8 | D4:8 Bb3:8 | D4:8 Bb3:8 | C4:8 A3:8 | F3:8 D3:8',
        drum: 'k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h.',
      },
      B: {
        chords: 'Eb | Bb | Cm | F | Eb | Gm | F | Bb',
        lead: 'Eb4:4 G4:4 Bb4:4 G4:4 | D5:4 C5:4 Bb4:4 A4:4 | C5:4 Eb5:4 G5:4 F5:4 | C5:4 D5:4 C5:4 A4:4 | Bb4:4 G4:4 Eb4:4 G4:4 | G4:8 Bb4:4 D5:4 | A4:4 C5:4 F5:4 Eb5:4 | D5:4 Bb4:4 F4:4 Bb4:4',
        bass: 'Eb2:4 Bb2:4 Eb3:4 G2:4 | Bb2:4 F3:4 Bb2:4 D3:4 | C2:4 G2:4 C3:4 Eb3:4 | F2:4 C3:4 F2:4 A2:4 | Eb2:4 G2:4 Eb2:4 G2:4 | G2:4 D3:4 G2:4 Bb2:4 | F2:4 A2:4 F3:4 F2:4 | Bb2:4 F3:4 Bb2:4 D3:4',
        harm: 'G3:8 Bb3:8 | F3:8 D3:8 | Eb3:8 C3:8 | F3:8 A3:8 | G3:8 Eb3:8 | Bb3:8 D4:8 | C4:8 A3:8 | D3:8 Bb3:8',
        drum: 'k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h.',
      },
    },
  },
  // D minor, 4/4, fast. Battle music: syncopated 16th bass riff, fills.
  // Hook: dotted drive D-F-A in bar 1, chromatic G# push in bar 4.
  battle: {
    bpm: 150, beats: 4, grid: 4, echo: 0.08, form: ['A', 'A', 'B', 'A'],
    sections: {
      A: {
        chords: 'Dm | Dm | Bb | A | Dm | Dm | A | Dm',
        lead: 'D4:3 F4:1 A4:4 F4:4 E4:2 D4:2 | F4:4 E4:2 D4:2 F4:4 A4:4 | Bb4:4 A4:2 G4:2 F4:4 D4:4 | A4:4 G#4:2 B4:2 A4:4 C#5:4 | D5:4 C5:4 Bb4:4 A4:4 | F4:4 A4:4 D5:4 F5:4 | E5:4 C#5:4 A4:4 E4:4 | D4:4 F#4:4 A4:4 F#4:4',
        bass: 'D2:2 D2:1 R:1 D2:2 R:2 D3:1 F2:1 D2:2 A2:2 D2:2 | D2:2 D2:1 R:1 D2:2 R:2 F2:1 A2:1 D2:2 F2:2 D2:2 | Bb1:2 Bb1:1 R:1 Bb1:2 R:2 Bb2:1 D2:1 Bb1:2 F2:2 Bb1:2 | A1:2 A1:1 R:1 A1:2 R:2 A2:1 C#2:1 A1:2 E2:2 G#1:1 A1:1 | D2:2 D2:1 R:1 D2:2 R:2 D3:1 F2:1 D2:2 A2:2 D2:2 | D2:2 D2:1 R:1 D2:2 R:2 F2:1 A2:1 D2:2 F2:2 D2:2 | A1:2 A1:1 R:1 A1:2 R:2 A2:1 C#2:1 A1:2 E2:2 A1:2 | D2:2 D2:1 R:1 D2:2 R:2 D3:1 F2:1 D2:2 A2:2 D2:2',
        harm: 'D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 F3:1 | D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 F3:1 | Bb2:1 D3:1 F3:1 Bb3:1 F3:1 D3:1 Bb2:1 D3:1 F3:1 Bb3:1 F3:1 D3:1 Bb2:1 D3:1 F3:1 D3:1 | A2:1 C#3:1 E3:1 A3:1 E3:1 C#3:1 A2:1 C#3:1 E3:1 A3:1 E3:1 C#3:1 A2:1 C#3:1 E3:1 C#3:1 | D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 F3:1 | D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 F3:1 | A2:1 C#3:1 E3:1 A3:1 E3:1 C#3:1 A2:1 C#3:1 E3:1 A3:1 E3:1 C#3:1 A2:1 C#3:1 E3:1 C#3:1 | D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 F3:1',
        drum: 'k..h..s.h..h..s. | k..h..s.h..h..s. | k..h..s.h..h..s. | khshkhshkhshkhso | k..h..s.h..h..s. | k..h..s.h..h..s. | k..h..s.h..h..s. | khshkhshkhshkhso',
      },
      B: {
        chords: 'Gm | Bb | Dm | A | Gm | C | Dm | A',
        lead: 'G4:3 Bb4:1 D5:4 Bb4:4 A4:4 | D5:4 Bb4:4 D5:4 F5:4 | F5:4 D5:4 A4:4 F4:4 | E5:4 C#5:4 A4:4 E4:4 | G4:4 Bb4:4 G4:4 C5:4 | E5:4 F5:4 A5:4 G5:4 | F5:4 Eb5:2 D5:2 A4:4 F4:4 | E4:4 G#4:2 A4:2 A4:4 F4:4',
        bass: 'G1:2 G1:1 R:1 G1:2 R:2 G2:1 Bb1:1 G1:2 D2:2 G1:2 | Bb1:2 Bb1:1 R:1 Bb1:2 R:2 Bb2:1 D2:1 Bb1:2 F2:2 Bb1:2 | D2:2 D2:1 R:1 D2:2 R:2 D3:1 F2:1 D2:2 A2:2 D2:2 | A1:2 A1:1 R:1 A1:2 R:2 A2:1 C#2:1 A1:2 E2:2 G#1:1 A1:1 | G1:2 G1:1 R:1 G1:2 R:2 G2:1 Bb1:1 G1:2 D2:2 G1:2 | C2:2 C2:1 R:1 C2:2 R:2 C3:1 E2:1 C2:2 G2:2 C2:2 | D2:2 D2:1 R:1 D2:2 R:2 F2:1 A2:1 D2:2 F2:2 D2:2 | A1:2 A1:1 R:1 A1:2 R:2 A2:1 C#2:1 A1:2 E2:2 G#1:1 A1:1',
        harm: 'G2:1 Bb2:1 D3:1 G3:1 D3:1 Bb2:1 G2:1 Bb2:1 D3:1 G3:1 D3:1 Bb2:1 G2:1 Bb2:1 D3:1 Bb2:1 | Bb2:1 D3:1 F3:1 Bb3:1 F3:1 D3:1 Bb2:1 D3:1 F3:1 Bb3:1 F3:1 D3:1 Bb2:1 D3:1 F3:1 D3:1 | D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 F3:1 | A2:1 C#3:1 E3:1 A3:1 E3:1 C#3:1 A2:1 C#3:1 E3:1 A3:1 E3:1 C#3:1 A2:1 C#3:1 E3:1 C#3:1 | G2:1 Bb2:1 D3:1 G3:1 D3:1 Bb2:1 G2:1 Bb2:1 D3:1 G3:1 D3:1 Bb2:1 G2:1 Bb2:1 D3:1 Bb2:1 | C3:1 E3:1 G3:1 C4:1 G3:1 E3:1 C3:1 E3:1 G3:1 C4:1 G3:1 E3:1 C3:1 E3:1 G3:1 E3:1 | D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 D4:1 A3:1 F3:1 D3:1 F3:1 A3:1 F3:1 | A2:1 C#3:1 E3:1 A3:1 E3:1 C#3:1 A2:1 C#3:1 E3:1 A3:1 E3:1 C#3:1 A2:1 C#3:1 E3:1 C#3:1',
        drum: 'k..h..s.h..h..s. | k..h..s.h..h..s. | k..h..s.h..h..s. | khshkhshkhshkhso | k..h..s.h..h..s. | k..h..s.h..h..s. | k..h..s.h..h..s. | khshkhshkhshkhso',
      },
    },
  },
  // C minor, 4/4. Heavy boss music: stomping 16th riff, drum fills.
  // Hook: stomping C-Eb-G in bar 1, rising to Eb5 in bar 6.
  boss: {
    bpm: 132, beats: 4, grid: 4, echo: 0.06, form: ['A', 'B', 'A'],
    sections: {
      A: {
        chords: 'Cm | Cm | Ab | G | Cm | Cm | G | Cm',
        lead: 'C4:3 Eb4:1 G4:4 Eb4:4 C4:4 | Eb4:4 D4:2 C4:2 Eb4:4 G4:4 | Ab4:4 G4:2 F4:2 Eb4:4 C4:4 | B4:4 A4:2 G4:2 D4:4 F#4:4 | G4:4 Eb4:4 C4:4 Eb4:4 | Eb4:4 G4:4 C5:4 Eb5:4 | D5:4 B4:4 G4:4 B4:4 | C5:4 Bb4:4 Ab4:4 G4:4',
        bass: 'C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2 | C2:2 C2:1 C2:1 C2:2 R:2 Eb2:1 G2:1 C2:2 Ab1:2 C2:2 | Ab1:2 Ab1:1 Ab1:1 Ab1:2 R:2 Ab2:1 C2:1 Ab1:2 Eb2:2 Ab1:2 | G1:2 G1:1 G1:1 G1:2 R:2 G2:1 B1:1 G1:2 D2:2 F#1:1 G1:1 | C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2 | C2:2 C2:1 C2:1 C2:2 R:2 Eb2:1 G2:1 C2:2 Ab1:2 C2:2 | G1:2 G1:1 G1:1 G1:2 R:2 G2:1 B1:1 G1:2 D2:2 G1:2 | C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2',
        harm: 'C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1 | C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1 | Ab2:1 C3:1 Eb3:1 Ab3:1 Eb3:1 C3:1 Ab2:1 C3:1 Eb3:1 Ab3:1 Eb3:1 C3:1 Ab2:1 C3:1 Eb3:1 C3:1 | G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 B2:1 | C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1 | C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1 | G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 B2:1 | C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1',
        drum: 'k..s..sh..s..sh. | k..s..sh..s..sh. | k..s..sh..s..sh. | k..s..shkskskskh | k..s..sh..s..sh. | k..s..sh..s..sh. | k..s..sh..s..sh. | khshssshkhshssso',
      },
      B: {
        chords: 'Cm | Eb | Ab | G | Fm | Bb | G | Cm',
        lead: 'C5:4 Bb4:4 Ab4:4 G4:4 | G4:4 Bb4:4 Eb5:4 D5:4 | Eb5:4 C5:4 Ab4:4 C5:4 | B4:4 D5:4 B4:4 G4:4 | Ab4:4 C5:4 F5:4 Eb5:4 | D5:4 F5:4 G5:4 F5:4 | Eb5:4 D5:4 B4:4 G4:4 | C5:4 Bb4:4 Ab4:4 G4:4',
        bass: 'C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2 | Eb2:2 Eb2:1 Eb2:1 Eb2:2 R:2 Eb3:1 G2:1 Eb2:2 Bb1:2 Eb2:2 | Ab1:2 Ab1:1 Ab1:1 Ab1:2 R:2 Ab2:1 C2:1 Ab1:2 Eb2:2 Ab1:2 | G1:2 G1:1 G1:1 G1:2 R:2 G2:1 B1:1 G1:2 D2:2 G1:2 | F1:2 F1:1 F1:1 F1:2 R:2 F2:1 Ab1:1 F1:2 C2:2 F1:2 | Bb1:2 Bb1:1 Bb1:1 Bb1:2 R:2 Bb2:1 D2:1 Bb1:2 F2:2 Bb1:2 | G1:2 G1:1 G1:1 G1:2 R:2 G2:1 B1:1 G1:2 D2:2 F#1:1 G1:1 | C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2',
        harm: 'C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1 | Eb3:1 G3:1 Bb3:1 Eb4:1 Bb3:1 G3:1 Eb3:1 G3:1 Bb3:1 Eb4:1 Bb3:1 G3:1 Eb3:1 G3:1 Bb3:1 G3:1 | Ab2:1 C3:1 Eb3:1 Ab3:1 Eb3:1 C3:1 Ab2:1 C3:1 Eb3:1 Ab3:1 Eb3:1 C3:1 Ab2:1 C3:1 Eb3:1 C3:1 | G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 B2:1 | F2:1 Ab2:1 C3:1 F3:1 C3:1 Ab2:1 F2:1 Ab2:1 C3:1 F3:1 C3:1 Ab2:1 F2:1 Ab2:1 C3:1 Ab2:1 | Bb2:1 D3:1 F3:1 Bb3:1 F3:1 D3:1 Bb2:1 D3:1 F3:1 Bb3:1 F3:1 D3:1 Bb2:1 D3:1 F3:1 D3:1 | G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 B2:1 | C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1',
        drum: 'k..s..sh..s..sh. | k..s..sh..s..sh. | k..s..sh..s..sh. | k..s..shkskskskh | k..s..sh..s..sh. | k..s..sh..s..sh. | k..s..sh..s..sh. | khshssshkhshssso',
      },
    },
  },
  // F minor, 7/8. Fiend music: menacing ostinato, accents grouped 2+2+3.
  // Hook: climbing ostinato line in bar 6 to F5, then a step down.
  fiend: {
    bpm: 126, beats: 3.5, grid: 4, spb: 14, echo: 0.1, form: ['A', 'B', 'A'],
    sections: {
      A: {
        chords: 'Fm | Fm | Db | C | Fm | Ab | C | Fm',
        lead: 'F4:4 Ab4:4 G4:2 F4:2 G4:2 | Ab4:2 G4:2 F4:4 Eb4:2 D4:2 C4:2 | Db4:4 C4:2 Bb3:2 Ab3:4 Bb3:2 | C4:4 E4:4 G4:4 B3:2 | C4:2 Db4:2 Eb4:2 F4:4 Ab4:4 | Ab4:2 C5:2 Db5:2 Eb5:2 F5:6 | Eb5:2 D5:2 C5:4 B4:2 A4:2 C5:2 | C5:4 Ab4:4 G4:2 F4:4',
        bass: 'F2:2 F2:2 F2:2 F2:2 F3:2 F2:2 C3:2 | F2:2 F2:2 F2:2 F2:2 F3:2 F2:2 C3:2 | Db2:2 Db2:2 Db2:2 Db2:2 Db3:2 Db2:2 Ab2:2 | C2:2 C2:2 C2:2 C2:2 C3:2 C2:2 G2:2 | F2:2 F2:2 F2:2 F2:2 F3:2 F2:2 C3:2 | Ab1:2 Ab1:2 Ab1:2 Ab1:2 Ab2:2 Ab1:2 Eb2:2 | C2:2 C2:2 C2:2 C2:2 C3:2 C2:2 G2:2 | F2:2 F2:2 F2:2 F2:2 F3:2 F2:2 C3:2',
        harm: 'C4:2 Ab3:2 F3:2 Ab3:2 C4:2 Ab3:2 F3:2 | C4:2 Ab3:2 F3:2 Eb3:2 D3:2 C3:2 F3:2 | Ab3:2 Db4:2 C4:2 Ab3:2 F3:2 Db3:2 Ab3:2 | E3:2 G3:2 C4:2 E4:2 G3:2 E3:2 B3:2 | Ab3:2 F3:2 Eb3:2 Db3:2 C3:2 F3:2 Ab3:2 | Eb4:2 C4:2 Ab3:2 F3:2 Db3:2 Eb3:2 F3:2 | D4:2 B4:2 G3:2 E4:2 C4:2 E3:2 G3:2 | Ab3:2 G3:2 F3:2 Eb3:2 D3:2 F3:2 C3:2',
        drum: 'k.h.s.h.s.h..s | k.h.s.h.s.h..s | k.h.s.h.s.h..s | k.h.s.hskhskhs | k.h.s.h.s.h..s | k.h.s.h.s.h..s | k.h.s.h.s.h..s | k.h.s.hskhskso',
      },
      B: {
        chords: 'Fm | Gb | Db | Eb | Fm | Bbm | C | Fm',
        lead: 'F4:2 Ab4:2 C5:4 Bb4:2 Ab4:2 G4:2 | Gb4:4 F4:2 Eb4:2 Db4:4 Eb4:2 | F4:4 Ab4:4 Db5:4 C5:2 | Bb4:4 G4:4 Eb4:4 D4:2 | C4:2 F4:2 Ab4:2 C5:4 Bb4:2 Ab4:2 | Bb4:4 D5:4 F5:4 Ab5:2 | G5:4 E5:4 F5:4 D5:2 | C5:4 Bb4:2 Ab4:2 G4:2 F4:4',
        bass: 'F2:2 F2:2 F2:2 F2:2 F3:2 F2:2 C3:2 | Gb1:2 Gb1:2 Gb1:2 Gb1:2 Gb2:2 Gb1:2 Db2:2 | Db2:2 Db2:2 Db2:2 Db2:2 Db3:2 Db2:2 Ab2:2 | Eb2:2 Eb2:2 Eb2:2 Eb2:2 Eb3:2 Eb2:2 Bb2:2 | F2:2 F2:2 F2:2 F2:2 F3:2 F2:2 C3:2 | Bb1:2 Bb1:2 Bb1:2 Bb1:2 Bb2:2 Bb1:2 F2:2 | C2:2 C2:2 C2:2 C2:2 C3:2 C2:2 G2:2 | F2:2 F2:2 F2:2 F2:2 F3:2 F2:2 C3:2',
        harm: 'Ab3:2 F3:2 Eb3:2 F3:2 Ab3:2 C4:2 Eb4:2 | Db4:2 Bb3:2 Gb3:2 F3:2 Eb3:2 Db3:2 Bb3:2 | Ab3:2 F3:2 Db3:2 Ab3:2 C4:2 Db4:2 Ab3:2 | G3:2 Eb3:2 Bb3:2 G3:2 Eb3:2 D3:2 Bb3:2 | F3:2 Eb3:2 Db3:2 C3:2 Bb3:2 Ab3:2 G3:2 | D4:2 Bb3:2 F3:2 Ab3:2 D4:2 F4:2 Ab4:2 | F4:2 E4:2 C4:2 G3:2 B3:2 D4:2 E4:2 | Eb4:2 C4:2 Ab3:2 G3:2 F3:2 Eb3:2 C3:2',
        drum: 'k.h.s.h.s.h..s | k.h.s.h.s.h..s | k.h.s.h.s.h..s | k.h.s.h.s.h..s | k.h.s.h.s.h..s | k.h.s.h.s.h..s | k.h.s.hskhskhs | k.h.s.hskhskso',
      },
    },
  },
  // A minor, 3/4. Odile's lullaby: the clock motif as a music-box lullaby.
  // Hook: motif A-E-C-B-A sung slowly in bar 1, answered in bar 2.
  odile: {
    bpm: 72, beats: 3, echo: 0.3, harmWave: 'tri', form: ['A', 'B'],
    sections: {
      A: {
        chords: 'Am | Em | F | E | Am | F | E | Am',
        lead: 'A3:2 E4:2 C4:4 B3:2 A3:2 | G4:4 E4:4 G4:4 | C5:6 A4:2 F4:4 | G#4:4 B4:4 A4:2 G#4:2 | A4:4 C5:4 B4:2 A4:2 | A4:2 C5:2 F5:4 E5:2 D5:2 | B4:4 C#5:2 B4:2 A4:4 | A4:2 B4:2 C5:4 A4:4',
        bass: 'A2:4 A3:4 E3:4 | E2:4 E3:4 B2:4 | F2:4 F3:4 C3:4 | E2:4 E3:4 B2:4 | A2:4 A3:4 E3:4 | F2:4 F3:4 C3:4 | E2:4 E3:4 B2:4 | A2:4 E3:4 A3:4',
        harm: 'C4:4 A3:4 E3:4 | B3:4 G3:4 E4:4 | A3:4 F3:4 C4:4 | B3:4 G#3:4 E4:4 | C4:4 A3:4 E3:4 | F3:4 A3:4 C4:4 | C#4:4 B3:4 A3:4 | E3:4 A3:4 C4:4',
        drum: '...... | ...... | ...... | ...... | ...... | ...... | ...... | ......',
      },
      B: {
        chords: 'Am | Dm | Am | E | F | G | E | Am',
        lead: 'A3:4 E4:4 C4:4 | D4:4 F4:4 A4:4 | A4:2 G4:2 E4:2 A4:2 E4:4 | G#4:4 B4:4 E5:4 | D5:2 C5:2 Bb4:2 A4:2 G4:2 F4:2 | G4:4 B4:4 D5:4 | C#5:4 B4:4 A4:4 | E4:2 G4:2 A4:4 C4:4',
        bass: 'A2:4 A3:4 E3:4 | D2:4 D3:4 A2:4 | A2:4 A3:4 A2:4 | E2:4 E3:4 B2:4 | F2:4 F3:4 C3:4 | G2:4 G3:4 D3:4 | E2:4 E3:4 B2:4 | A2:4 A3:4 E3:4',
        harm: 'E3:4 C4:4 A3:4 | F3:4 D3:4 A3:4 | E3:4 A3:4 C4:4 | E4:4 B3:4 G#3:4 | A3:4 F3:4 C4:4 | B3:4 G3:4 D4:4 | B3:4 A3:4 G#3:4 | C4:4 A3:4 E3:4',
        drum: '...... | ...... | ...... | ...... | ...... | ...... | ...... | ......',
      },
    },
  },
  // C minor, 4/4. Final boss: clock motif intro over ticking, full theme,
  // breakdown with the motif alone over ticking, theme returns, climax.
  // Hook: four short ticks settling on a long C in bar 1 of each section.
  final: {
    bpm: 138, beats: 4, grid: 4, echo: 0.1, form: ['Intro', 'Theme', 'Break', 'Theme2', 'Climax', 'Theme2'],
    sections: {
      Intro: {
        chords: 'Cm | Cm | Ab | G | Cm | Cm | Eb | G',
        lead: 'C4:2 G4:2 Eb4:2 D4:2 C4:8 | R:8 C4:4 Eb4:4 | Ab4:8 R:8 | G4:4 R:4 B3:4 R:4 | C4:6 Eb4:2 Eb4:8 | Eb4:4 R:4 Eb4:4 C4:4 | Eb4:16 | D4:4 R:4 B3:4 D4:4',
        bass: 'C2:16 | C2:16 | Ab1:16 | G1:16 | C2:16 | C2:16 | Eb2:16 | G1:16',
        harm: 'R:16 | R:16 | R:16 | R:16 | R:16 | R:16 | R:16 | R:16',
        drum: 't.t.t.t.t.t.t.t. | t.t.t.t.t.t.t.t. | t.t.t.t.t.t.t.t. | t.t.t.tt.t.t.t.t | t.t.t.t.t.t.t.t. | t.t.t.t.t.t.t.t. | t.t.t.t.t.t.t.t. | t.t.t.tt.t.t.t.t',
      },
      Theme: {
        chords: 'Cm | Cm | Ab | G | Cm | Fm | G | Cm',
        lead: 'C4:2 G4:2 Eb4:2 D4:2 C4:8 | Eb4:4 G4:4 Eb4:4 C4:4 | Eb4:4 C5:4 Ab4:4 Eb4:4 | B4:4 A4:2 G4:2 D4:4 G4:4 | C5:4 Bb4:4 Ab4:4 G4:4 | Ab4:4 C5:4 F5:4 Eb5:4 | D5:4 B4:4 G4:4 B4:4 | C4:4 Eb4:4 G4:4 C5:4',
        bass: 'C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2 | C2:2 C2:1 C2:1 C2:2 R:2 Eb2:1 G2:1 C2:2 Ab1:2 C2:2 | Ab1:2 Ab1:1 Ab1:1 Ab1:2 R:2 Ab2:1 C2:1 Ab1:2 Eb2:2 Ab1:2 | G1:2 G1:1 G1:1 G1:2 R:2 G2:1 B1:1 G1:2 D2:2 F#1:1 G1:1 | C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2 | F1:2 F1:1 F1:1 F1:2 R:2 F2:1 Ab1:1 F1:2 C2:2 F1:2 | G1:2 G1:1 G1:1 G1:2 R:2 G2:1 B1:1 G1:2 D2:2 G1:2 | C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2',
        harm: 'C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1 | C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1 | Ab2:1 C3:1 Eb3:1 Ab3:1 Eb3:1 C3:1 Ab2:1 C3:1 Eb3:1 Ab3:1 Eb3:1 C3:1 Ab2:1 C3:1 Eb3:1 C3:1 | G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 B2:1 | C4:1 Eb4:1 G4:1 C5:1 G4:1 Eb4:1 C4:1 Eb4:1 G4:1 C5:1 G4:1 Eb4:1 C4:1 Eb4:1 G4:1 Eb4:1 | F3:1 Ab3:1 C4:1 F4:1 C4:1 Ab3:1 F3:1 Ab3:1 C4:1 F4:1 C4:1 Ab3:1 F3:1 Ab3:1 C4:1 Ab3:1 | G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 B2:1 | C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1',
        drum: 'k..h..s.h..h..s. | k..h..s.h..h..s. | k..h..s.h..h..s. | khshkhshkhshkhso | k..h..s.h..h..s. | k..h..s.h..h..s. | k..h..s.h..h..s. | khshkhshkhshkhso',
      },
      Break: {
        chords: 'Cm | Eb | Ab | G | Cm | Fm | G | Cm',
        lead: 'C4:4 G4:4 Eb4:4 D4:2 C4:2 | Eb4:8 R:4 Bb3:4 | Ab4:8 Eb4:4 Bb4:4 | G4:4 R:4 B4:4 G4:4 | C4:12 G4:4 | F4:4 Ab4:4 C5:4 Bb4:4 | B4:4 D5:4 B4:4 G4:4 | Eb4:4 D4:4 C4:8',
        bass: 'C2:16 | Eb2:16 | Ab1:16 | G1:16 | C2:16 | F1:16 | G1:16 | C2:16',
        harm: 'R:16 | R:16 | R:16 | R:16 | R:16 | R:16 | R:16 | R:16',
        drum: 't.t.t.t.t.t.t.t. | t.t.t.t.t.t.t.t. | t.t.t.t.t.t.t.t. | t.t.t.tt.t.t.t.t | t.t.t.t.t.t.t.t. | t.t.t.t.t.t.t.t. | t.t.t.t.t.t.t.t. | t.t.t.tt.t.t.t.t',
      },
      Theme2: {
        chords: 'Cm | Ab | Eb | G | Cm | Fm | Ab | G',
        lead: 'C4:2 G4:2 Eb4:2 D4:2 C4:8 | Ab4:4 Eb4:4 C4:4 Ab4:4 | G4:4 Bb4:4 Eb5:4 D5:4 | B4:4 D5:4 B4:4 G4:4 | G4:4 C5:4 Eb5:4 D5:4 | F4:4 Ab4:4 C5:4 F5:4 | Eb5:4 C5:4 Ab4:4 Eb4:4 | D4:4 F#4:4 B4:4 G4:4',
        bass: 'C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2 | Ab1:2 Ab1:1 Ab1:1 Ab1:2 R:2 Ab2:1 C2:1 Ab1:2 Eb2:2 Ab1:2 | Eb2:2 Eb2:1 Eb2:1 Eb2:2 R:2 Eb3:1 G2:1 Eb2:2 Bb1:2 Eb2:2 | G1:2 G1:1 G1:1 G1:2 R:2 G2:1 B1:1 G1:2 D2:2 G1:2 | C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2 | F1:2 F1:1 F1:1 F1:2 R:2 F2:1 Ab1:1 F1:2 C2:2 F1:2 | Ab1:2 Ab1:1 Ab1:1 Ab1:2 R:2 Ab2:1 C2:1 Ab1:2 Eb2:2 Ab1:2 | G1:2 G1:1 G1:1 G1:2 R:2 G2:1 B1:1 G1:2 D2:2 F#1:1 G1:1',
        harm: 'C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1 | Ab2:1 C3:1 Eb3:1 Ab3:1 Eb3:1 C3:1 Ab2:1 C3:1 Eb3:1 Ab3:1 Eb3:1 C3:1 Ab2:1 C3:1 Eb3:1 C3:1 | Eb3:1 G3:1 Bb3:1 Eb4:1 Bb3:1 G3:1 Eb3:1 G3:1 Bb3:1 Eb4:1 Bb3:1 G3:1 Eb3:1 G3:1 Bb3:1 G3:1 | G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 B2:1 | C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1 | F3:1 Ab3:1 C4:1 F4:1 C4:1 Ab3:1 F3:1 Ab3:1 C4:1 F4:1 C4:1 Ab3:1 F3:1 Ab3:1 C4:1 Ab3:1 | Ab2:1 C3:1 Eb3:1 Ab3:1 Eb3:1 C3:1 Ab2:1 C3:1 Eb3:1 Ab3:1 Eb3:1 C3:1 Ab2:1 C3:1 Eb3:1 C3:1 | G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 G3:1 D3:1 B2:1 G2:1 B2:1 D3:1 B2:1',
        drum: 'k..h..s.h..h..s. | k..h..s.h..h..s. | k..h..s.h..h..s. | khshkhshkhshkhso | k..h..s.h..h..s. | k..h..s.h..h..s. | k..h..s.h..h..s. | khshkhshkhshkhso',
      },
      Climax: {
        chords: 'Cm | Cm | Ab | G | Cm | Gm | Ab | Cm',
        lead: 'C4:4 Eb4:4 G4:4 C5:4 | C5:4 Ab4:4 G4:4 Eb4:4 | Ab4:4 C5:4 Eb5:4 C5:4 | D5:4 B4:4 G4:4 F#4:4 | C4:8 Eb4:4 G4:4 | Bb4:4 D5:4 G5:4 F5:4 | Eb5:4 C5:4 Ab4:4 C5:4 | C5:4 Ab4:4 G4:4 Eb4:4',
        // climax section of final (see drum line below)
        bass: 'C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2 | C2:2 C2:1 C2:1 C2:2 R:2 Eb2:1 G2:1 C2:2 Ab1:2 C2:2 | Ab1:2 Ab1:1 Ab1:1 Ab1:2 R:2 Ab2:1 C2:1 Ab1:2 Eb2:2 Ab1:2 | G1:2 G1:1 G1:1 G1:2 R:2 G2:1 B1:1 G1:2 D2:2 F#1:1 G1:1 | C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2 | G1:2 G1:1 G1:1 G1:2 R:2 G2:1 Bb1:1 G1:2 D2:2 G1:2 | Ab1:2 Ab1:1 Ab1:1 Ab1:2 R:2 Ab2:1 C2:1 Ab1:2 Eb2:2 Ab1:2 | C2:2 C2:1 C2:1 C2:2 R:2 C3:1 Eb2:1 C2:2 G2:2 C2:2',
        harm: 'C4:1 Eb4:1 G4:1 C5:1 G4:1 Eb4:1 C4:1 Eb4:1 G4:1 C5:1 G4:1 Eb4:1 C4:1 Eb4:1 G4:1 Eb4:1 | C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1 | Ab3:1 C4:1 Eb4:1 Ab4:1 Eb4:1 C4:1 Ab3:1 C4:1 Eb4:1 Ab4:1 Eb4:1 C4:1 Ab3:1 C4:1 Eb4:1 C4:1 | G3:1 B3:1 D4:1 G4:1 D4:1 B3:1 G3:1 B3:1 D4:1 G4:1 D4:1 B3:1 G3:1 B3:1 D4:1 B3:1 | C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1 | G3:1 Bb3:1 D4:1 G4:1 D4:1 Bb3:1 G3:1 Bb3:1 D4:1 G4:1 D4:1 Bb3:1 G3:1 Bb3:1 D4:1 Bb3:1 | Ab3:1 C4:1 Eb4:1 Ab4:1 Eb4:1 C4:1 Ab3:1 C4:1 Eb4:1 Ab4:1 Eb4:1 C4:1 Ab3:1 C4:1 Eb4:1 C4:1 | C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 C4:1 G3:1 Eb3:1 C3:1 Eb3:1 G3:1 Eb3:1',
        drum: 'k..s..sh..s..sh. | k..s..sh..s..sh. | k..s..sh..s..sh. | k..s..shkskskskh | k..s..sh..s..sh. | k..s..sh..s..sh. | k..s..sh..s..sh. | khshssshkhshssso',
      },
    },
  },
  // A minor, 2/4, slow and soft. Game over music.
  // Hook: two-bar sigh A-E, F-C, answered by the E-major lift in bar 4.
  gameover: {
    bpm: 84, beats: 2, echo: 0.32, harmWave: 'tri', form: ['A', 'B'],
    sections: {
      A: {
        chords: 'Am | F | Dm | E | Am | F | E | Am',
        lead: 'A4:4 E4:4 | F4:4 C4:4 | D4:4 A4:2 G4:2 | B4:4 G#4:4 | A4:8 | F4:4 A4:4 | E4:4 B4:4 | A4:4 C5:4',
        bass: 'A2:4 A3:4 | F2:4 F3:4 | D2:4 D3:4 | E2:4 E3:4 | A2:8 | F2:4 F3:4 | E2:4 E3:4 | A2:4 A3:4',
        harm: 'C4:4 E3:4 | A3:8 | F3:4 A3:4 | G#3:4 E3:4 | C4:8 | C4:4 F3:4 | B3:4 G#3:4 | E4:4 A3:4',
        drum: '.... | .... | .... | .... | .... | .... | .... | ....',
      },
      B: {
        chords: 'Am | Dm | Bb | E | Am | F | Dm | E',
        lead: 'E4:4 A4:4 | F4:4 D4:4 | Bb4:4 F4:4 | G#4:4 B4:4 | A4:4 C5:4 | F4:4 D5:4 | A4:4 F4:4 | B4:4 G#4:4',
        bass: 'A2:4 A3:4 | D2:4 D3:4 | Bb1:4 Bb2:4 | E2:4 E3:4 | A2:4 A3:4 | F2:4 F3:4 | D2:4 D3:4 | E2:4 E3:4',
        harm: 'A3:4 C4:4 | A3:8 | D4:4 Bb3:4 | E3:4 B3:4 | E4:4 A3:4 | A3:4 F3:4 | F3:4 D3:4 | E3:4 G#3:4',
        drum: '.... | .... | .... | .... | .... | .... | .... | ....',
      },
    },
  },
  // D major, 4/4. Ending: Odile's lullaby in major, motif at the head,
  // sparse first statement growing to full voices, then a lifted B.
  // Hook: slow motif D-A-F#-E-D in bar 1, long notes after.
  ending: {
    bpm: 86, beats: 4, echo: 0.24, form: ['A1', 'A2', 'B', 'A2'],
    sections: {
      A1: {
        chords: 'D | Bm | G | A | D | G | A | D',
        lead: 'D4:4 A4:4 F#4:4 E4:2 D4:2 | F#4:4 D4:4 F#4:4 B4:4 | G4:8 B4:4 A4:4 | A4:4 E4:4 C#4:4 E4:4 | F#4:4 A4:4 D5:4 C#5:4 | B4:4 D5:4 B4:4 F#5:4 | E5:4 D5:4 C#5:4 B4:4 | A4:4 F#4:4 D4:8',
        bass: 'D2:8 A2:8 | B1:8 F#2:8 | G2:8 D3:8 | A2:8 E3:8 | D2:8 D3:8 | G2:8 D3:8 | A2:8 E3:8 | D2:16',
        harm: 'A3:16 | F#3:8 D3:8 | B3:8 G3:8 | E3:8 C#3:8 | A3:8 F#3:8 | D4:8 B3:8 | C#4:8 A3:8 | F#3:16',
        drum: '........ | ........ | ........ | ........ | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h.',
      },
      A2: {
        chords: 'D | Bm | G | A | D | G | A | D',
        lead: 'D4:4 A4:4 F#4:4 E4:2 D4:2 | F#4:4 D4:4 F#4:4 B4:4 | G4:8 B4:4 A4:4 | A4:4 E4:4 C#4:4 E4:4 | F#4:4 A4:4 D5:4 C#5:4 | B4:4 D5:4 B4:4 F#5:4 | E5:4 D5:4 C#5:4 B4:4 | A4:4 F#4:4 D4:8',
        bass: 'D2:4 A2:4 D3:4 F#2:4 | B1:4 F#2:4 B2:4 D3:4 | G2:4 D3:4 G2:4 B2:4 | A2:4 E3:4 A2:4 C#3:4 | D2:4 A2:4 D3:4 F#2:4 | G2:4 B2:4 D3:4 G2:4 | A2:4 E3:4 A2:4 C#3:4 | D2:4 A2:4 D3:4 A2:4',
        harm: 'F#3:4 A3:4 D4:4 A3:4 | D3:4 F#3:4 B3:4 D4:4 | B3:4 G3:4 D3:4 B3:4 | E3:4 A3:4 C#4:4 A3:4 | A3:4 F#3:4 D3:4 A3:4 | G3:4 B3:4 D4:4 B3:4 | C#4:4 A3:4 E3:4 A3:4 | A3:4 F#3:4 D3:4 F#3:4',
        drum: 'k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.hs',
      },
      B: {
        chords: 'G | Em | C | D | G | C | D | G',
        lead: 'G4:4 B4:4 D5:4 B4:4 | E4:4 G4:4 B4:4 A4:4 | C5:4 E5:4 G5:4 F5:4 | F5:4 E5:4 D5:4 C#5:4 | B4:4 D5:4 B4:4 G4:4 | A4:4 G4:2 F4:2 E4:4 G4:4 | A4:4 F#4:4 A4:4 C#5:4 | B4:4 G4:4 D4:8',
        bass: 'G2:4 D3:4 G2:4 B2:4 | E2:4 B2:4 E3:4 G2:4 | C2:4 G2:4 C3:4 E3:4 | D2:4 A2:4 D3:4 F#2:4 | G2:4 B2:4 D3:4 G2:4 | C2:4 G2:4 E3:4 C3:4 | D2:4 F#2:4 A2:4 D3:4 | G2:4 D3:4 G2:4 B2:4',
        harm: 'D4:4 B3:4 G3:4 B3:4 | G3:4 E3:4 B3:4 A3:4 | E4:4 C4:4 G3:4 E3:4 | E4:4 D4:4 C#4:4 B3:4 | D4:4 B3:4 G3:4 B3:4 | F3:4 E3:4 G3:4 C4:4 | F#3:4 A3:4 D4:4 F#3:4 | G3:4 B3:4 D4:4 G3:4',
        drum: 'k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.h. | k.h.k.hs',
      },
    },
  },
  // Jingles (loop: false). victory ~7 s: 3.5 s fanfare, then a soft vamp.
  victory: {
    bpm: 138, beats: 4, echo: 0.16, loop: false, form: ['A'],
    sections: {
      A: {
        chords: 'D | A | G | D',
        lead: 'D4:4 F#4:4 A4:4 D5:4 | C#5:4 B4:4 A4:4 F#4:4 | G4:8 B4:4 A4:4 | F#4:8 D4:8',
        bass: 'D2:4 A2:4 D3:4 F#2:4 | A2:4 E3:4 A2:4 C#3:4 | G2:8 B2:4 D3:4 | D2:8 D3:8',
        harm: 'F#3:2 A3:2 D4:2 A3:2 F#3:2 A3:2 D4:2 A3:2 | E3:2 A3:2 C#4:2 A3:2 E3:2 A3:2 C#4:2 A3:2 | B3:8 G3:8 | A3:8 F#3:8',
        drum: 'khshkhsh | khshkhsh | ........ | ........',
      },
    },
  },
  levelup: {
    bpm: 132, beats: 4, echo: 0.14, loop: false, form: ['A'],
    sections: {
      A: {
        chords: 'C',
        lead: 'E4:4 G4:4 C5:4 E5:4',
        bass: 'C2:4 G2:4 C3:4 E3:4',
        harm: 'C3:2 E3:2 G3:2 C4:2 G3:2 E3:2 C3:2 E3:2',
        drum: 'khshkhsh',
      },
    },
  },
  inn: {
    bpm: 120, beats: 4, echo: 0.3, harmWave: 'tri', loop: false, form: ['A'],
    sections: {
      A: {
        chords: 'F | C',
        lead: 'F4:8 A4:8 | G4:4 F4:4 E4:4 F4:4',
        bass: 'F2:16 | C2:8 G2:8',
        harm: 'A3:16 | E3:8 C3:8',
        drum: '........ | ........',
      },
    },
  },
  fanfare_item: {
    bpm: 126, beats: 4, echo: 0.14, loop: false, form: ['A'],
    sections: {
      A: {
        chords: 'G',
        lead: 'G4:4 B4:4 D5:4 G5:4',
        bass: 'G2:4 D3:4 G2:4 B2:4',
        harm: 'G3:2 B3:2 D4:2 B3:2 G3:2 B3:2 D4:2 B3:2',
        drum: 'kskskosh',
      },
    },
  },
  hour: {
    bpm: 96, beats: 4, echo: 0.38, harmWave: 'tri', loop: false, form: ['A'],
    sections: {
      A: {
        chords: 'D | D',
        lead: 'D4:8 A4:8 | F#4:8 D4:8',
        bass: 'D2:16 | D2:16',
        harm: 'D4:8 F#4:8 | A4:8 D5:8',
        drum: 'k....... | k...h...',
      },
    },
  },
};
