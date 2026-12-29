// HOURBOUND chiptune audio engine: synthesized music, jingles and SFX.
// Plain ES module, no dependencies. All calls are safe no-ops without Web Audio.
const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const midiOf = (ch, base) => ch === '.' ? -1 : ch === '-' ? -2 : ALPHABET.indexOf(ch) + base;
const clamp01 = v => Math.max(0, Math.min(1, v));

// TRACKS: id -> {bpm, beats (beats/bar), grid (steps per beat, 2 or 4),
//   spb (steps/bar, overrides beats*grid), loop, duty, leadBase, bassBase,
//   harmBase, lead, bass, harm, drum}. Channel strings are tracker patterns:
//   one char per step. '.' = rest, '-' = hold previous note, any other char
//   encodes midi = ALPHABET.indexOf(ch) + channel base. Drum chars:
//   k=kick, s=snare, h=hat, t=tick, o=open hat, .=rest. All channels of a
//   track have equal length. Jingles have loop:false.
// Scores are hand-written in tools/audio_score.mjs; tools/audio_build.mjs
// converts them into the block below.
export const TRACKS = {
  "title": {"bpm":92,"beats":3,"loop":true,"duty":0.25,"echo":0.22,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"ELI-GEI-GEB-EGJ-N-L-JIG-IGEIL-GJGJG-DGL-JIIGE--GELI-GEI-GEB-EGJ-N-L-JIG-IGEIL-GJGJG-DGL-JIIGE--GG-JNLJLJGJO-NLJLN-L-IEGEGIJ-LNOQS-QOLNO-NLN-MIF-ELI-GEI-GEB-EGJ-N-L-JIG-IGEIL-GJGJG-DGL-JIIGE--G","bass":"E-Q-L-B-N-I-J-V-Q-L-X-S-E-L-Q-G-S-N-L-P-S-E-Q-L-E-Q-L-B-N-I-J-V-Q-L-X-S-E-L-Q-G-S-N-L-P-S-E-Q-L-G-S-N-C-O-J-J-Q-J-E-Q-L-G-N-S-C-J-O-L-X-S-B-N-I-E-Q-L-B-N-I-J-V-Q-L-X-S-E-L-Q-G-S-N-L-P-S-E-Q-L-","harm":"9-6-4-6-4-2-2-4-7-4---1-6-9-6-7-6-4-4-1-9-9---6-9-6-4-6-4-2-2-4-7-4---1-6-9-6-7-6-4-4-1-9-9---6-7-B-9-4-7-C-E-B-9-6-9-E-B-9-7-7-9-B-C-B-9-6-3-B-9-6-4-6-4-2-2-4-7-4---1-6-9-6-7-6-4-4-1-9-9---6-","drum":"k.h.k.k.h.k.k.h.k.k.h.k.k.h.k.k.h.k.k.h.k.kshs.hk.h.k.k.h.k.k.h.k.k.h.k.k.h.k.k.h.k.k.h.k.kshs.hk.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.kshskhk.h.k.k.h.k.k.h.k.k.h.k.k.h.k.k.h.k.k.h.k.kshs.h"},
  "prologue": {"bpm":58,"beats":4,"loop":true,"duty":0.125,"echo":0.3,"harmWave":"tri","leadBase":48,"bassBase":24,"harmBase":48,"lead":"L---..G-H---L-J-G-L-O-N-N---K-G-L-N-O-G-H-L-O-L-N-Q-N-J-O-N-L-..G-----L-M-Q-L-H-L-O-L-H-G-K-N-K-L-G-O-N-L-N-O-L-G-K-N-L-L-----..","bass":"L---S---H---O---L---S---G---N---L---S---H---O---J---Q---L-------L-------M---T---H---O---G---N---L---S---E---L---G---N---L-------","harm":"G---C---9---5---C---G---B---8---G---C---C---9---E---B---G-------C---9---E---A---5---9---8---G---C---9---9---5---B---G---C-------","drum":"................................................................................................................................"},
  "overworld": {"bpm":112,"beats":4,"loop":true,"echo":0.18,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"JNLJG-J-GJN-J-LJO-NLJ-G-I-L-I-G-JNJLN-L-N-LJG-J-LIEIL-N-J--LN-J-JNLJG-J-GJN-J-LJO-NLJ-G-I-L-I-G-JNJLN-L-N-LJG-J-LIEIL-N-J--LN-J-G-N-J-G-J-LNOQS-Q-N-J-G-I-G-E-I-GJN-O-NLL-JHG-J-G-L-O-NLN-M-I-N-JNLJG-J-GJN-J-LJO-NLJ-G-I-L-I-G-JNJLN-L-N-LJG-J-LIEIL-N-J--LN-J-","bass":"J-Q-J-N-G-N-S-J-C-J-O-S-E-L-Q-I-J-N-Q-J-G-J-G-N-E-I-L-Q-J-Q-N-J-J-Q-J-N-G-N-S-J-C-J-O-S-E-L-Q-I-J-N-Q-J-G-J-G-N-E-I-L-Q-J-Q-N-J-G-S-N-S-C-J-O-S-J-Q-J-N-E-L-Q-I-G-J-G-N-C-S-J-O-L-S-L-O-B-I-N-I-J-Q-J-N-G-N-S-J-C-J-O-S-E-L-Q-I-J-N-Q-J-G-J-G-N-E-I-L-Q-J-Q-N-J-","harm":"B-7-4-7-7-4-2-4-4-7-C-G-6-9-E-9-E-B-7-B-B-7-4-7-9-6-2-6-7-B-E-7-B-7-4-7-7-4-2-4-4-7-C-G-6-9-E-9-E-B-7-B-B-7-4-7-9-6-2-6-7-B-E-7-7-4-B-9-4-7-C-G-E-B-7-B-9-6-2-6-B-9-7-4-9-H-4-7-C-9-4-9-6-3-B-6-B-7-4-7-7-4-2-4-4-7-C-G-6-9-E-9-E-B-7-B-B-7-4-7-9-6-2-6-7-B-E-7-","drum":"k.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.kskskoshk.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.kskskoshk.h.s.h.k.h.s.h.k.h.s.h.k.h.s.osk.h.s.h.k.h.s.h.k.h.s.h.kskskoshk.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.k.h.s.h.kskskosh"},
  "overworld2": {"bpm":118,"beats":4,"loop":true,"echo":0.14,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"JNLJG-J-GJN-J-LJO-NLJ-G-I-L-I-G-JNJLN-L-N-LJG-J-LIEIL-N-J-L-N-J-N-L-N-Q-O-Q-S-Q-Q-P-N-L-N-L-J-G-GJN-J-LJJ-HGJ-L-L-N-L-I-J---N-J-JNLJG-J-GJN-J-LJO-NLJ-G-I-L-I-G-JNJLN-L-N-LJG-J-LIEIL-N-J-L-N-J-","bass":"J-N-V-Q-G-J-S-N-C-G-O-J-E-I-Q-L-J-N-V-Q-G-J-S-N-E-I-Q-L-J-N-V-J-J-N-V-Q-C-G-O-J-E-I-Q-L-J-N-V-Q-G-J-S-N-C-G-O-J-E-I-Q-L-J-N-V-J-J-N-V-Q-G-J-S-N-C-G-O-J-E-I-Q-L-J-N-V-Q-G-J-S-N-E-I-Q-L-J-N-V-J-","harm":"7BEB7BEB47B747B704740474269626967BEB7BEB47B747B7269626967BEB7BEBE-B-7-B-7-C-G-C-6-9-E-9-B-7-E-B-7-B-G-B-4-7-C-7-9-6-2-6-E-B-7-B-7BEB7BEB47B747B704740474269626967BEB7BEB47B747B7269626967BEB7BEB","drum":"khshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhsokhshkhshkhshkhshkhshkhshkhshkhsokhshkhshkhshkhshkhshkhshkhshkhsokhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhso"},
  "town": {"bpm":92,"beats":4,"loop":true,"echo":0.16,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"G-J-O-N-L-O-L-G-H-L-H-G-J-N-Q-N-O-N-L-J-N-Q-S-Q-Q-O-L-H-GJO-J-G-G-J-O-N-L-O-L-G-H-L-H-G-J-N-Q-N-O-N-L-J-N-Q-S-Q-Q-O-L-H-GJO-J-G-H-L-O-L-J-G-J-N-N-LJG-J-L---G-L-L-O-Q-O-J-N-Q-U-S-Q-O-N-J---N-J-G-J-O-N-L-O-L-G-H-L-H-G-J-N-Q-N-O-N-L-J-N-Q-S-Q-Q-O-L-H-GJO-J-G-","bass":"C-J-O-S-L-S-L-O-H-O-H-L-J-Q-J-N-C-J-O-S-G-N-S-J-H-L-O-H-C-J-O-S-C-J-O-S-L-S-L-O-H-O-H-L-J-Q-J-N-C-J-O-S-G-N-S-J-H-L-O-H-C-J-O-S-H-O-H-L-C-J-O-S-G-N-S-J-L-S-L-O-H-L-H-O-J-N-Q-J-C-J-O-S-J-Q-J-N-C-J-O-S-L-S-L-O-H-O-H-L-J-Q-J-N-C-J-O-S-G-N-S-J-H-L-O-H-C-J-O-S-","harm":"7-4-0-4-4-9-C-9-9-5-0-5-B-7-2-B-7-C-G-C-7-B-G-B-9-C-H-9-7-4-0-4-7-4-0-4-4-9-C-9-9-5-0-5-B-7-2-B-7-C-G-C-7-B-G-B-9-C-H-9-7-4-0-4-9-5-0-5-4-7-C-7-7-4-B-7-C-9-4-9-5-9-C-9-B-E-J-E-C-G-J-G-2-B-7-B-7-4-0-4-4-9-C-9-9-5-0-5-B-7-2-B-7-C-G-C-7-B-G-B-9-C-H-9-7-4-0-4-","drum":"k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.hsk.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.hsk.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.hsk.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.hs"},
  "castle": {"bpm":84,"beats":4,"loop":true,"echo":0.12,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"E-I-L-I-J-N-Q-N-L-I-E-I-G-D-G-L-L-Q-N-L-N-Q-N-U-S-Q-P-N-L-I-E---B-I-E-E-J-Q-N-J-G-J-N-L-G-IGD-9-B-E-I-N-L-P-U-S-S-P-L-G-I-L-E---","bass":"E-L-Q-I-J-Q-J-N-E-I-Q-I-L-S-L-P-E-L-Q-I-J-N-Q-J-L-S-L-P-E-L-Q-L-B-I-N-Q-J-Q-J-N-G-N-S-J-L-S-P-L-B-I-N-Q-I-P-I-L-L-S-L-P-E-L-Q-E-","harm":"6-9-E-9-B-7-2-B-6-9-E-6-1-4-9-4-6-E-B-9-E-B-7-B-D-9-4-B-9-6-2-6-2-6-B-6-B-7-2-B-7-4-B-9-6-4-1-4-2-6-B-E-D-9-6-9-9-D-G-9-9-6-2-9-","drum":"k.s.k.s.k.s.k.s.k.s.k.s.k.s.k.shk.s.k.s.k.s.k.s.k.s.k.s.k.s.k.s.k.s.k.s.k.s.k.s.k.s.k.s.k.s.k.shk.s.k.s.k.s.k.s.k.s.k.s.k.s.k.s."},
  "shop": {"bpm":134,"beats":4,"loop":true,"echo":0.1,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"HLH-LMLJM-LJH-E-HJLMO-L-J-G-C-G-HLH-L-M-M-JHE-A-E-A-E-J-G-J-G-C-E-H-M-L-O-L-H-L-J-M-Q-M-L-J-G-J-M-L-J-M-H-L-H-E-M-LJH-J-L-H-C---","bass":"H-O-H-L-M-T-M-Q-H-L-O-H-C-J-O-S-H-O-H-L-M-Q-M-H-J-Q-M-J-C-J-O-S-M-Q-M-H-H-O-H-L-J-Q-J-M-C-J-O-S-M-T-M-Q-E-L-Q-H-J-M-Q-J-H-O-H-O-","harm":"059C959C2A52A52A9CH9C95947C4740459C959C952A52A52AE7AEA7A740747C75AEA5AEA9CHC959CAEJEA7AE74074C472A5AEA5A59E95925EA72A75759C95050","drum":"k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h."},
  "dungeon": {"bpm":88,"beats":4,"loop":true,"echo":0.26,"leadBase":48,"bassBase":24,"harmBase":36,"lead":"G---..B-C-G-J-G-GIJLJ-G-I-F-I-N-J-G-J-I-L-O---N-F-I-N-I-G---J-G-N-L-J-G-E-J-N-L-L-G-O-N-I-N-K-I-G-J-J-N-L-S---P-N-I-F-I-G---B-G-","bass":"G-------C---J---G-------B---I---G-------L---S---B---N---G-------G-------J---Q---L---S---B---N---C---J---E---L---B---I---G-------","harm":"J---N---G---C---N---J---F---B-I-J---G---O---L---I---F---J-------J---G---N---J---O---L---K---N---O---G---I---L---F---I---J-------","drum":"k.......k.......k.......k.......k.......k.......k.......k.......k.......k.h.....k.......k.......k.......k.h.....k.......k......."},
  "crypt": {"bpm":56,"beats":4,"loop":true,"echo":0.3,"harmWave":"tri","leadBase":48,"bassBase":24,"harmBase":36,"lead":"E-----9-E---M-L-M-L-M-Q-P-N-L-J-L-H-E-I-M-L-J-H-G-L-P-N-L-H-E---H-L-Q-O-M-Q-M-H-J-M-Q-R-P-N-L-G-H-L-H-T-S-Q-O-M-M---Q-O-I-L-D-G-","bass":"E-------E-------A-------9-------E-------7-------9-------E-------E-------A-------7-------9-------E-------C-------A-------9-------","harm":"L-------H-------E---M---G---D---H-------A-E-J---D---G---L-------L---H---E---A-H-J---E---G---L---O---L---J---G---M---L---D---G---","drum":"................................................................................................................................"},
  "volcano": {"bpm":142,"beats":4,"grid":4,"loop":true,"echo":0.12,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"G--IJ-------I-G-J---N-L-J---G---G---..J-N---L---I-----F-I---N---N---L---J-I-G---L-------O---N---N---M-K-I---F---G---J---G---B---G-N-L---J---I---J---N---Q---N---O---N---L---J---L---I---E---I---G---J---N---S---O-----------L---N---I---F---I---G-----------B---","bass":"G-G.G-..SJG-N-G-C-C.C-..OGC-J-C-G-G.G-..SJG-N-G-B-B.B-..NFB-I-K-G-G.G-..SJG-N-G-L-L.L-..XOL-S-L-B-B.B-..NFB-I-M-G-G.G-..SJG-N-G-G-G.G-..SJG-N-G-J-J.J-..VNJ-Q-J-C-C.C-..OGC-J-C-E-E.E-..QIE-L-E-G-G.G-..SJG-N-G-L-L.L-..XOL-S-L-B-B.B-..NFB-I-B-G-G.G-..SJG-N-G-","harm":"47BGB747BGB747B7047C74047C74047447BGB747BGB747B76BFB6BFB6BFB6BFB47BGB747BGB747B79CGC9CGC9CGC9CGC6BFB6BFB6BFB6BFB47BGB747BGB747B747BGB747BGB747B77BEB7BEB7BEB7BEB047C74047C740474269E96269E96269647BGB747BGB747B79CGC9CGC9CGC9CGC6BFB6BFB6BFB6BFB47BGB747BGB747B7","drum":"khshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhsokhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhskhsohkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhsokhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhshkhskhsoh"},
  "ice": {"bpm":74,"beats":4,"loop":true,"echo":0.28,"harmWave":"tri","leadBase":48,"bassBase":24,"harmBase":48,"lead":"M-Q-M-H-H-----..J-M-Q-M-L-O-L-H-Q-M-H-M-F-J-M-T-O-Q-O-M-H-M-Q-M-J---Q-M-F-J-M-J-H-M-Q-M-O-L-G-L-M---J-M-O-R-V-T-O-Q-O-L-M---H-M-","bass":"A---M---M-------J---Q---H---O---M---T---F---M---H---O---M-------J---Q---F---M---M---T---H---O---7---J---C---J---H---O---M-------","harm":"H---E---9-------E---A---C---9---5---E---A---7---C---9---E-------E-------7---A---E---5---9---C---A---7---F---C---9---5---E-------","drum":"k.h.k.h.........k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h."},
  "sunken": {"bpm":70,"beats":3,"loop":true,"echo":0.3,"harmWave":"tri","leadBase":48,"bassBase":24,"harmBase":48,"lead":"L--O-NL-JHG-JNQ-ONJ-NJGILIG-ECHLO-SQNLJ-N-GLO-L-H-L-O-LJGLG-J-LNQ-O-NJG-H-L-M-LOT-SQO-NJG-GLO-L-","bass":"L-X-S-H-T-O-J-V-Q-G-S-N-L-X-S-H-T-O-J-V-Q-L-X-S-H-T-O-L-X-S-J-V-Q-G-S-N-E-Q-L-H-T-O-G-S-N-L-X-S-","harm":"G-9-C-5-9-C-B-7-E-7-4-B-4-E-C-9-5-C-B-7-E-C-9-G-C-5-9-4-9-7-B-E-7-9-7-4-5-9-A-5-9-C-7-B-G-9-C-G-","drum":"k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s.k.h.s."},
  "orrery": {"bpm":122,"beats":4,"grid":4,"loop":true,"echo":0.08,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"LNLJL---H---G---G--HJ---L---N---L---J---H---G---N---K---G---K---L--JN---L---G---E---H---L---O---N---L---K---G---L-------H---G---G---L---O---N---L---J---H---G---H---L---Q---O---N---K---N---L---O---L---H---L---N---Q---S---Q---N---Q---N---J---L-----------G---","bass":"LLLLL---X---L---L-L-L-L-L-L-L-L-H-H-H-H-H-H-H-H-G-G-G-G-G-G-G-G-L-L-L-L-L-L-L-L-E-E-E-E-E-E-E-E-G-G-G-G-G-G-G-G-L-L-L-L-L-L-L-L-L-L-L-L-L-L-L-L-H-H-H-H-H-H-H-H-E-E-E-E-E-E-E-E-G-G-G-G-G-G-G-G-H-H-H-H-H-H-H-H-J-J-J-J-J-J-J-J-G-G-G-G-G-G-G-G-L-L-L-L-L-L-L-L-","harm":"4-7-9-C-9-7-4-7-C-B-9-7-5-7-9-B-5-9-C-9-5-9-C-9-B-8-4-8-B-8-4-8-C-9-4-9-C-9-4-9-5-9-2-5-9-E-9-5-8-B-G-B-8-B-4-8-9-C-G-C-9-5-4-9-C-9-4-9-C-9-4-9-9-5-0-5-9-5-C-5-9-5-2-5-9-C-9-5-B-8-4-8-B-8-4-8-5-9-C-9-5-9-C-9-E-B-7-B-E-B-7-B-B-8-4-8-B-8-G-B-4-9-C-9-4-9-C-9-","drum":"ktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttktttttttkttttttt"},
  "ship": {"bpm":98,"beats":3,"loop":true,"echo":0.18,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"JNQ-NLJLNO-NNLJ-GJI-GEILNLJGJNG--JNJLIGIL-N-LJNJGJNJLGLONLJGJLO-NLLIGIE-GIJN-JOQS-QONLILN-NLJ-GJ","bass":"J-V-Q-C-O-J-J-V-Q-E-Q-L-J-V-Q-G-S-N-E-Q-L-J-V-Q-G-S-N-L-X-S-C-O-J-E-Q-L-G-S-N-C-O-J-E-Q-L-J-V-Q-","harm":"B-7-E-4-7-C-E-B-7-9-6-2-7-B-E-B-7-4-6-9-E-B-7-E-B-7-4-C-9-4-4-7-C-6-9-E-7-B-G-4-7-C-9-6-B-7-B-E-","drum":"k.hkh.k.hkh.k.hkh.k.hkh.k.hkh.k.hkh.k.hkh.k.hkh.k.hkh.k.hkh.k.hkh.k.hkh.k.hkh.k.hkh.k.hkh.k.hkh."},
  "airship": {"bpm":106,"beats":4,"loop":true,"echo":0.24,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"M-H-M-Q-Q-O-M-L-J-M-R-Q-O-L-H-L-M-Q-M-H-M-Q-M-T-O-Q-O-L-M-----Q-F-J-M-J-Q-O-M-L-O-R-V-T-O-Q-O-L-M-J-F-J-J---M-Q-L-O-T-R-Q-M-H-M-","bass":"M-T-M-Q-J-Q-J-M-F-M-R-J-H-O-H-L-M-Q-M-H-J-M-Q-J-H-L-O-H-M---Y-M-F-M-R-J-M-T-M-Q-C-J-O-R-H-O-H-L-F-J-F-J-J-Q-J-M-H-L-T-H-M-T-M-Q-","harm":"2---5---A---7---7---3---9---C---E---A---E---A---C---9---5---2---7---A---5---2---3---0---5---9---7---3---A---E---C---9---2---A---","drum":"k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h."},
  "battle": {"bpm":150,"beats":4,"grid":4,"loop":true,"echo":0.08,"leadBase":48,"bassBase":24,"harmBase":36,"lead":"E--HL---H---G-E-H---G-E-H---L---M---L-J-H---E---L---K-N-L---P---Q---O---M---L---H---L---Q---T---S---P---L---G---E---I---L---I---E--HL---H---G-E-H---G-E-H---L---M---L-J-H---E---L---K-N-L---P---Q---O---M---L---H---L---Q---T---S---P---L---G---E---I---L---I---J--MQ---M---L---Q---M---Q---T---T---Q---L---H---S---P---L---G---J---M---J---O---S---T---X---V---T---R-Q-L---H---G---K-L-L---H---E--HL---H---G-E-H---G-E-H---L---M---L-J-H---E---L---K-N-L---P---Q---O---M---L---H---L---Q---T---S---P---L---G---E---I---L---I---","bass":"E-E.E-..QHE-L-E-E-E.E-..HLE-H-E-A-A.A-..MEA-H-A-9-9.9-..LD9-G-89E-E.E-..QHE-L-E-E-E.E-..HLE-H-E-9-9.9-..LD9-G-9-E-E.E-..QHE-L-E-E-E.E-..QHE-L-E-E-E.E-..HLE-H-E-A-A.A-..MEA-H-A-9-9.9-..LD9-G-89E-E.E-..QHE-L-E-E-E.E-..HLE-H-E-9-9.9-..LD9-G-9-E-E.E-..QHE-L-E-7-7.7-..JA7-E-7-A-A.A-..MEA-H-A-E-E.E-..QHE-L-E-9-9.9-..LD9-G-897-7.7-..JA7-E-7-C-C.C-..OGC-J-C-E-E.E-..HLE-H-E-9-9.9-..LD9-G-89E-E.E-..QHE-L-E-E-E.E-..HLE-H-E-A-A.A-..MEA-H-A-9-9.9-..LD9-G-89E-E.E-..QHE-L-E-E-E.E-..HLE-H-E-9-9.9-..LD9-G-9-E-E.E-..QHE-L-E-","harm":"EHLQLHEHLQLHEHLHEHLQLHEHLQLHEHLHAEHMHEAEHMHEAEHE9DGLGD9DGLGD9DGDEHLQLHEHLQLHEHLHEHLQLHEHLQLHEHLH9DGLGD9DGLGD9DGDEHLQLHEHLQLHEHLHEHLQLHEHLQLHEHLHEHLQLHEHLQLHEHLHAEHMHEAEHMHEAEHE9DGLGD9DGLGD9DGDEHLQLHEHLQLHEHLHEHLQLHEHLQLHEHLH9DGLGD9DGLGD9DGDEHLQLHEHLQLHEHLH7AEJEA7AEJEA7AEAAEHMHEAEHMHEAEHEEHLQLHEHLQLHEHLH9DGLGD9DGLGD9DGD7AEJEA7AEJEA7AEACGJOJGCGJOJGCGJGEHLQLHEHLQLHEHLH9DGLGD9DGLGD9DGDEHLQLHEHLQLHEHLHEHLQLHEHLQLHEHLHAEHMHEAEHMHEAEHE9DGLGD9DGLGD9DGDEHLQLHEHLQLHEHLHEHLQLHEHLQLHEHLH9DGLGD9DGLGD9DGDEHLQLHEHLQLHEHLH","drum":"k..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsok..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsok..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsok..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsok..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsok..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsok..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsok..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhso"},
  "boss": {"bpm":132,"beats":4,"grid":4,"loop":true,"echo":0.06,"leadBase":48,"bassBase":24,"harmBase":36,"lead":"C--FJ---F---C---F---E-C-F---J---K---J-H-F---C---N---L-J-E---I---J---F---C---F---F---J---O---R---Q---N---J---N---O---M---K---J---O---M---K---J---J---M---R---Q---R---O---K---O---N---Q---N---J---K---O---T---R---Q---T---V---T---R---Q---N---J---O---M---K---J---C--FJ---F---C---F---E-C-F---J---K---J-H-F---C---N---L-J-E---I---J---F---C---F---F---J---O---R---Q---N---J---N---O---M---K---J---","bass":"C-CCC-..OFC-J-C-C-CCC-..FJC-8-C-8-888-..KC8-F-8-7-777-..JB7-E-67C-CCC-..OFC-J-C-C-CCC-..FJC-8-C-7-777-..JB7-E-7-C-CCC-..OFC-J-C-C-CCC-..OFC-J-C-F-FFF-..RJF-A-F-8-888-..KC8-F-8-7-777-..JB7-E-7-5-555-..H85-C-5-A-AAA-..MEA-H-A-7-777-..JB7-E-67C-CCC-..OFC-J-C-C-CCC-..OFC-J-C-C-CCC-..FJC-8-C-8-888-..KC8-F-8-7-777-..JB7-E-67C-CCC-..OFC-J-C-C-CCC-..FJC-8-C-7-777-..JB7-E-7-C-CCC-..OFC-J-C-","harm":"CFJOJFCFJOJFCFJFCFJOJFCFJOJFCFJF8CFKFC8CFKFC8CFC7BEJEB7BEJEB7BEBCFJOJFCFJOJFCFJFCFJOJFCFJOJFCFJF7BEJEB7BEJEB7BEBCFJOJFCFJOJFCFJFCFJOJFCFJOJFCFJFFJMRMJFJMRMJFJMJ8CFKFC8CFKFC8CFC7BEJEB7BEJEB7BEB58CHC858CHC858C8AEHMHEAEHMHEAEHE7BEJEB7BEJEB7BEBCFJOJFCFJOJFCFJFCFJOJFCFJOJFCFJFCFJOJFCFJOJFCFJF8CFKFC8CFKFC8CFC7BEJEB7BEJEB7BEBCFJOJFCFJOJFCFJFCFJOJFCFJOJFCFJF7BEJEB7BEJEB7BEBCFJOJFCFJOJFCFJF","drum":"k..s..sh..s..sh.k..s..sh..s..sh.k..s..sh..s..sh.k..s..shkskskskhk..s..sh..s..sh.k..s..sh..s..sh.k..s..sh..s..sh.khshssshkhshsssok..s..sh..s..sh.k..s..sh..s..sh.k..s..sh..s..sh.k..s..shkskskskhk..s..sh..s..sh.k..s..sh..s..sh.k..s..sh..s..sh.khshssshkhshsssok..s..sh..s..sh.k..s..sh..s..sh.k..s..sh..s..sh.k..s..shkskskskhk..s..sh..s..sh.k..s..sh..s..sh.k..s..sh..s..sh.khshssshkhshssso"},
  "fiend": {"bpm":126,"beats":3.5,"grid":4,"spb":14,"loop":true,"echo":0.1,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"H---K---J-H-J-K-J-H---F-E-C-D---C-A-8---A-C---G---J---B-C-D-F-H---K---K-O-P-R-T-----R-Q-O---N-L-O-O---K---J-H---H-K-O---M-K-J-I---H-F-D---F-H---K---P---O-M---J---F---E-C-H-K-O---M-K-M---Q---T---W-V---S---T---Q-O---M-K-J-H---H---K---J-H-J-K-J-H---F-E-C-D---C-A-8---A-C---G---J---B-C-D-F-H---K---K-O-P-R-T-----R-Q-O---N-L-O-O---K---J-H---","bass":"H-H-H-H-T-H-O-H-H-H-H-T-H-O-D-D-D-D-P-D-K-C-C-C-C-O-C-J-H-H-H-H-T-H-O-8-8-8-8-K-8-F-C-C-C-C-O-C-J-H-H-H-H-T-H-O-H-H-H-H-T-H-O-6-6-6-6-I-6-D-D-D-D-D-P-D-K-F-F-F-F-R-F-M-H-H-H-H-T-H-O-A-A-A-A-M-A-H-C-C-C-C-O-C-J-H-H-H-H-T-H-O-H-H-H-H-T-H-O-H-H-H-H-T-H-O-D-D-D-D-P-D-K-C-C-C-C-O-C-J-H-H-H-H-T-H-O-8-8-8-8-K-8-F-C-C-C-C-O-C-J-H-H-H-H-T-H-O-","harm":"C-8-5-8-C-8-5-C-8-5-3-2-0-5-8-D-C-8-5-1-8-4-7-C-G-7-4-B-8-5-3-1-0-5-8-F-C-8-5-1-3-5-E-N-7-G-C-4-7-8-7-5-3-2-5-0-8-5-3-5-8-C-F-D-A-6-5-3-1-A-8-5-1-8-C-D-8-7-3-A-7-3-2-A-5-3-1-0-A-8-7-E-A-5-8-E-H-K-H-G-C-7-B-E-G-F-C-8-7-5-3-0-C-8-5-8-C-8-5-C-8-5-3-2-0-5-8-D-C-8-5-1-8-4-7-C-G-7-4-B-8-5-3-1-0-5-8-F-C-8-5-1-3-5-E-N-7-G-C-4-7-8-7-5-3-2-5-0-","drum":"k.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.hskhskhsk.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.hskhsksok.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.hskhskhsk.h.s.hskhsksok.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.hskhskhsk.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.h.s.h..sk.h.s.hskhskso"},
  "odile": {"bpm":72,"beats":3,"loop":true,"echo":0.3,"harmWave":"tri","leadBase":48,"bassBase":24,"harmBase":48,"lead":"9GC-B9J-G-J-O--LH-K-N-LKL-O-NLLOT-SQN-PNL-LNO-L-9-G-C-E-H-L-LJGLG-K-N-S-QOMLJHJ-N-Q-P-N-L-GJL-C-","bass":"L-X-S-G-S-N-H-T-O-G-S-N-L-X-S-H-T-O-G-S-N-L-S-X-L-X-S-E-Q-L-L-X-L-G-S-N-H-T-O-J-V-Q-G-S-N-L-X-S-","harm":"C-9-4-B-7-G-9-5-C-B-8-G-C-9-4-5-9-C-D-B-9-4-9-C-4-C-9-5-2-9-4-9-C-G-B-8-9-5-C-B-7-E-B-9-8-C-9-4-","drum":"................................................................................................"},
  "final": {"bpm":138,"beats":4,"grid":4,"loop":true,"echo":0.1,"leadBase":48,"bassBase":24,"harmBase":36,"lead":"C-J-F-E-C-------........C---F---K-------........J---....B---....C-----F-F-------F---....F---C---F---------------E---....B---E---C-J-F-E-C-------F---J---F---C---F---O---K---F---N---L-J-E---J---O---M---K---J---K---O---T---R---Q---N---J---N---C---F---J---O---C---J---F---E-C-F-------....A---K-------F---M---J---....N---J---C-----------J---H---K---O---M---N---Q---N---J---F---E---C-------C-J-F-E-C-------K---F---C---K---J---M---R---Q---N---Q---N---J---J---O---R---Q---H---K---O---T---R---O---K---F---E---I---N---J---C---F---J---O---O---K---J---F---K---O---R---O---Q---N---J---I---C-------F---J---M---Q---V---T---R---O---K---O---O---K---J---F---C-J-F-E-C-------K---F---C---K---J---M---R---Q---N---Q---N---J---J---O---R---Q---H---K---O---T---R---O---K---F---E---I---N---J---","bass":"C---------------C---------------8---------------7---------------C---------------C---------------F---------------7---------------C-CCC-..OFC-J-C-C-CCC-..FJC-8-C-8-888-..KC8-F-8-7-777-..JB7-E-67C-CCC-..OFC-J-C-5-555-..H85-C-5-7-777-..JB7-E-7-C-CCC-..OFC-J-C-C---------------F---------------8---------------7---------------C---------------5---------------7---------------C---------------C-CCC-..OFC-J-C-8-888-..KC8-F-8-F-FFF-..RJF-A-F-7-777-..JB7-E-7-C-CCC-..OFC-J-C-5-555-..H85-C-5-8-888-..KC8-F-8-7-777-..JB7-E-67C-CCC-..OFC-J-C-C-CCC-..FJC-8-C-8-888-..KC8-F-8-7-777-..JB7-E-67C-CCC-..OFC-J-C-7-777-..JA7-E-7-8-888-..KC8-F-8-C-CCC-..OFC-J-C-C-CCC-..OFC-J-C-8-888-..KC8-F-8-F-FFF-..RJF-A-F-7-777-..JB7-E-7-C-CCC-..OFC-J-C-5-555-..H85-C-5-8-888-..KC8-F-8-7-777-..JB7-E-67","harm":"................................................................................................................................CFJOJFCFJOJFCFJFCFJOJFCFJOJFCFJF8CFKFC8CFKFC8CFC7BEJEB7BEJEB7BEBORVaVRORVaVRORVRHKOTOKHKOTOKHKOK7BEJEB7BEJEB7BEBCFJOJFCFJOJFCFJF................................................................................................................................CFJOJFCFJOJFCFJF8CFKFC8CFKFC8CFCFJMRMJFJMRMJFJMJ7BEJEB7BEJEB7BEBCFJOJFCFJOJFCFJFHKOTOKHKOTOKHKOK8CFKFC8CFKFC8CFC7BEJEB7BEJEB7BEBORVaVRORVaVRORVRCFJOJFCFJOJFCFJFKORWROKORWROKOROJNQVQNJNQVQNJNQNCFJOJFCFJOJFCFJFJMQVQMJMQVQMJMQMKORWROKORWROKOROCFJOJFCFJOJFCFJFCFJOJFCFJOJFCFJF8CFKFC8CFKFC8CFCFJMRMJFJMRMJFJMJ7BEJEB7BEJEB7BEBCFJOJFCFJOJFCFJFHKOTOKHKOTOKHKOK8CFKFC8CFKFC8CFC7BEJEB7BEJEB7BEB","drum":"t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.tt.t.t.t.tt.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.tt.t.t.t.tk..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsok..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsot.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.tt.t.t.t.tt.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.t.tt.t.t.t.tk..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsok..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsok..s..sh..s..sh.k..s..sh..s..sh.k..s..sh..s..sh.k..s..shkskskskhk..s..sh..s..sh.k..s..sh..s..sh.k..s..sh..s..sh.khshssshkhshsssok..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhsok..h..s.h..h..s.k..h..s.h..h..s.k..h..s.h..h..s.khshkhshkhshkhso"},
  "gameover": {"bpm":84,"beats":2,"loop":true,"echo":0.32,"harmWave":"tri","leadBase":48,"bassBase":24,"harmBase":48,"lead":"L-G-H-C-E-LJN-K-L---H-L-G-N-L-O-G-L-H-E-M-H-K-N-L-O-H-Q-L-H-N-K-","bass":"L-X-H-T-E-Q-G-S-L---H-T-G-S-L-X-L-X-E-Q-A-M-G-S-L-X-H-T-E-Q-G-S-","harm":"C-4-9---5-9-8-4-C---C-5-B-8-G-9-9-C-9---E-A-4-B-G-9-9-5-5-2-4-8-","drum":"................................................................"},
  "ending": {"bpm":86,"beats":4,"loop":true,"echo":0.24,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"E-L-I-GEI-E-I-N-J---N-L-L-G-D-G-I-L-Q-P-N-Q-N-U-S-Q-P-N-L-I-E---E-L-I-GEI-E-I-N-J---N-L-L-G-D-G-I-L-Q-P-N-Q-N-U-S-Q-P-N-L-I-E---J-N-Q-N-G-J-N-L-O-S-V-T-T-S-Q-P-N-Q-N-J-L-JHG-J-L-I-L-P-N-J-E---E-L-I-GEI-E-I-N-J---N-L-L-G-D-G-I-L-Q-P-N-Q-N-U-S-Q-P-N-L-I-E---","bass":"E---L---B---I---J---Q---L---S---E---Q---J---Q---L---S---E-------E-L-Q-I-B-I-N-Q-J-Q-J-N-L-S-L-P-E-L-Q-I-J-N-Q-J-L-S-L-P-E-L-Q-L-J-Q-J-N-G-N-S-J-C-J-O-S-E-L-Q-I-J-N-Q-J-C-J-S-O-E-I-L-Q-J-Q-J-N-E-L-Q-I-B-I-N-Q-J-Q-J-N-L-S-L-P-E-L-Q-I-J-N-Q-J-L-S-L-P-E-L-Q-L-","harm":"9-------6---2---B---7---4---1---9---6---E---B---D---9---6-------6-9-E-9-2-6-B-E-B-7-2-B-4-9-D-9-9-6-2-9-7-B-E-B-D-9-4-9-9-6-2-6-E-B-7-B-7-4-B-9-G-C-7-4-G-E-D-B-E-B-7-B-5-4-7-C-6-9-E-6-7-B-E-7-6-9-E-9-2-6-B-E-B-7-2-B-4-9-D-9-9-6-2-9-7-B-E-B-D-9-4-9-9-6-2-6-","drum":"................................k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.hsk.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.hsk.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.h.k.hs"},
  "victory": {"bpm":138,"beats":4,"loop":false,"echo":0.16,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"E-I-L-Q-P-N-L-I-J---N-L-I---E---","bass":"E-L-Q-I-L-S-L-P-J---N-Q-E---Q---","harm":"69E969E949D949D9B---7---9---6---","drum":"khshkhshkhshkhsh................"},
  "levelup": {"bpm":132,"beats":4,"loop":false,"echo":0.14,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"G-J-O-S-","bass":"C-J-O-S-","harm":"047C7404","drum":"khshkhsh"},
  "inn": {"bpm":120,"beats":4,"loop":false,"echo":0.3,"harmWave":"tri","leadBase":48,"bassBase":24,"harmBase":48,"lead":"H---L---J-H-G-H-","bass":"H-------C---J---","harm":"9-------4---0---","drum":"................"},
  "fanfare_item": {"bpm":126,"beats":4,"loop":false,"echo":0.14,"leadBase":48,"bassBase":24,"harmBase":48,"lead":"J-N-Q-V-","bass":"J-Q-J-N-","harm":"7BEB7BEB","drum":"kskskosh"},
  "hour": {"bpm":96,"beats":4,"loop":false,"echo":0.38,"harmWave":"tri","leadBase":48,"bassBase":24,"harmBase":48,"lead":"E---L---I---E---","bass":"E-------E-------","harm":"E---I---L---Q---","drum":"k.......k...h..."}
};
const parseCache = new WeakMap();
export function parseTrack(id) {
  const def = TRACKS[id];
  if (!def) return null;
  if (parseCache.has(def)) return parseCache.get(def);
  const grid = def.grid ?? 2;
  const stepsPerBar = def.spb ?? def.beats * grid;
  const stepDur = 60 / def.bpm / grid;
  const steps = def.lead.length;
  const chan = (s, base) => [...s].map(c => midiOf(c, base));
  const eventsOf = arr => {
    const ev = new Map();
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] < 0) continue;
      let len = 1;
      while (i + len < arr.length && arr[i + len] === -2) len++;
      ev.set(i, { midi: arr[i], len });
    }
    return ev;
  };
  const lead = chan(def.lead, def.leadBase ?? 48);
  const bass = chan(def.bass, def.bassBase ?? 24);
  const harm = chan(def.harm, def.harmBase ?? 48);
  const parsed = {
    id, def, bpm: def.bpm, beats: def.beats, grid, stepsPerBar, steps,
    bars: steps / stepsPerBar, stepDur, duration: steps * stepDur,
    loop: def.loop !== false, lead, bass, harm, drum: def.drum,
    leadEv: eventsOf(lead), bassEv: eventsOf(bass), harmEv: eventsOf(harm),
  };
  parseCache.set(def, parsed);
  return parsed;
}
export function trackInfo(id) {
  const p = parseTrack(id);
  if (!p) return null;
  return { id, bpm: p.bpm, beats: p.beats, grid: p.grid, bars: p.bars, steps: p.steps, stepDur: p.stepDur, duration: p.duration, loop: p.loop };
}
const pulseVal = (phase, duty) => phase < duty ? 1 : -1;
const triVal = phase => 1 - 4 * Math.abs(Math.round(phase - .25) - (phase - .25));
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const freqOf = midi => 440 * Math.pow(2, (midi - 69) / 12);

// Offline software synth (mirrors the Web Audio voices). Returns a
// Float32Array of mono samples with sampleRate/peak/rms/duration attached.
export function renderTrack(id, sampleRate = 22050) {
  const p = parseTrack(id);
  const out = new Float32Array(0);
  if (!p) { out.sampleRate = sampleRate; out.duration = 0; out.peak = 0; out.rms = 0; return out; }
  const sr = sampleRate;
  const n = Math.ceil(p.duration * sr);
  const buf = new Float32Array(n);
  const rnd = mulberry(1234567);
  const noise = new Float32Array(n);
  for (let i = 0; i < n; i++) noise[i] = rnd() * 2 - 1;
  const lp = { lead: 0, harm: 0 };
  const addTone = (midi, t0, dur, type, duty, peak, lpKey, lpHz) => {
    const f = freqOf(midi);
    const i0 = Math.max(0, Math.floor(t0 * sr));
    const i1 = Math.min(n, Math.ceil((t0 + dur) * sr));
    const rel = Math.min(.04, dur * .3);
    const coef = 1 - Math.exp(-2 * Math.PI * lpHz / sr);
    let state = lpKey ? lp[lpKey] : 0;
    let phase = 0;
    for (let i = i0; i < i1; i++) {
      phase += f / sr; if (phase >= 1) phase -= 1;
      let v;
      if (type === 'pulse') { v = pulseVal(phase, duty); if (lpKey) { state += coef * (v - state); v = state; } }
      else if (type === 'tri') v = triVal(phase);
      else v = Math.sin(2 * Math.PI * phase);
      const t = i / sr - t0;
      let env = peak * Math.min(1, t / .008);
      if (t > dur - rel) env *= Math.max(0, (dur - t) / rel);
      else env *= .8 + .2 * Math.exp(-t * 8);
      buf[i] += v * env;
    }
    if (lpKey) lp[lpKey] = state;
  };
  const addDrum = (kind, t0) => {
    const i0 = Math.floor(t0 * sr);
    const dec = kind === 'k' ? .18 : kind === 's' ? .13 : kind === 'o' ? .16 : .045;
    const i1 = Math.min(n, i0 + Math.ceil(dec * sr));
    const pk = kind === 'k' ? .5 : kind === 's' ? .22 : kind === 't' ? .08 : .1;
    let prev = 0, ph = 0;
    for (let i = i0; i < i1; i++) {
      const t = i / sr - t0;
      let v;
      if (kind === 'k') {
        ph += (110 * Math.exp(-t * 18) + 42) / sr;
        v = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 16);
      } else {
        const w = noise[i % n];
        if (kind === 's') { const hp = w - prev; prev = w; v = hp * .7 * Math.exp(-t * 22) + w * .2 * Math.exp(-t * 30); }
        else if (kind === 't') { const hp = w - prev; prev = w; v = hp * Math.exp(-t * 60); }
        else { const hp = w - prev; prev = w; v = hp * Math.exp(-t * (kind === 'o' ? 14 : 55)); }
      }
      buf[i] += v * pk * (kind === 'k' ? 1 : 1);
    }
  };
  for (const [step, ev] of p.leadEv) addTone(ev.midi, step * p.stepDur, ev.len * p.stepDur * .95, 'pulse', p.def.duty ?? .25, .17, 'lead', 3200);
  for (const [step, ev] of p.bassEv) addTone(ev.midi, step * p.stepDur, ev.len * p.stepDur * .95, 'tri', .5, .26, null, 0);
  const harmType = p.def.harmWave === 'tri' ? 'tri' : 'pulse';
  for (const [step, ev] of p.harmEv) addTone(ev.midi, step * p.stepDur, ev.len * p.stepDur * .95, harmType, .125, harmType === 'tri' ? .11 : .09, 'harm', 2400);
  for (let i = 0; i < p.steps; i++) {
    const d = p.drum[i];
    if (d && d !== '.') addDrum(d, i * p.stepDur);
  }
  // Feedback echo (dotted-quarter), gentle low-pass in the loop.
  const wet = p.def.echo ?? .18;
  if (wet > 0) {
    const dSamples = Math.max(1, Math.round(p.stepDur * 3 * sr));
    const fb = .32, echoBuf = new Float32Array(n), state = { v: 0 };
    for (let i = dSamples; i < n; i++) {
      const src = buf[i - dSamples] + fb * echoBuf[i - dSamples];
      state.v += .12 * (src - state.v);
      echoBuf[i] = state.v;
      buf[i] += wet * state.v;
    }
  }
  let peak = 0, sum = 0;
  for (let i = 0; i < n; i++) { buf[i] = Math.tanh(buf[i] * .9) * .92; peak = Math.max(peak, Math.abs(buf[i])); sum += buf[i] * buf[i]; }
  buf.sampleRate = sr; buf.duration = p.duration; buf.peak = peak; buf.rms = Math.sqrt(sum / Math.max(1, n));
  return buf;
}

// ---- Web Audio engine ----
let ctx = null, built = false;
let musicBus, sfxBus, comp, leadBus, bassBus, harmBus, echoIn, echoDelay, echoWet;
let trackGain = null, noiseBuf = null, vibGain = null;
let volMusic = .8, volSfx = .9;
let timer = null, nextTime = 0, stepIdx = 0, left = null, cur = null; // cur: {id, parsed, isJingle, cb, prev, endAt, done}
let pendingMusic = null, hasPendingMusic = false, pendingJingle = [];
const waves = new Map();
const gainOf = v => v * v;

function pulseWave(duty) {
  const key = 'p' + duty;
  if (waves.has(key)) return waves.get(key);
  const N = 24, re = new Float32Array(N + 1), im = new Float32Array(N + 1);
  for (let n = 1; n <= N; n++) im[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
  const w = ctx.createPeriodicWave(re, im, { disableNormalization: true });
  waves.set(key, w);
  return w;
}
function triWave() {
  if (waves.has('tri')) return waves.get('tri');
  const N = 20, re = new Float32Array(N + 1), im = new Float32Array(N + 1);
  for (let n = 1; n <= N; n += 2) im[n] = (n % 4 === 1 ? -1 : 1) * 8 / (n * n * Math.PI * Math.PI);
  const w = ctx.createPeriodicWave(re, im, { disableNormalization: true });
  waves.set('tri', w);
  return w;
}
function buildGraph() {
  comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18; comp.knee.value = 18; comp.ratio.value = 8;
  comp.attack.value = .003; comp.release.value = .24;
  const master = ctx.createGain(); master.gain.value = .9;
  comp.connect(master); master.connect(ctx.destination);
  musicBus = ctx.createGain(); musicBus.gain.value = gainOf(volMusic) * .9; musicBus.connect(comp);
  sfxBus = ctx.createGain(); sfxBus.gain.value = gainOf(volSfx); sfxBus.connect(comp);
  const mkBus = (freq, q) => {
    const g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = q ?? .4;
    g.connect(f); return { g, f };
  };
  const L = mkBus(3500), B = mkBus(1000), H = mkBus(2600);
  leadBus = L.g; bassBus = B.g; harmBus = H.g;
  busFilters = [L.f, B.f, H.f];
  trackGain = ctx.createGain(); trackGain.gain.value = 1;
  L.f.connect(trackGain); B.f.connect(trackGain); H.f.connect(trackGain); trackGain.connect(musicBus);
  // Echo: feedback delay fed from lead/harm buses.
  echoIn = ctx.createGain(); echoIn.gain.value = 1;
  echoDelay = ctx.createDelay(1); echoDelay.delayTime.value = .3;
  const efb = ctx.createGain(); efb.gain.value = .32;
  const ef = ctx.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 1700;
  echoWet = ctx.createGain(); echoWet.gain.value = .16;
  echoIn.connect(echoDelay); echoDelay.connect(ef); ef.connect(efb); efb.connect(echoDelay);
  echoDelay.connect(echoWet); echoWet.connect(musicBus);
  leadBus.connect(echoIn); harmBus.connect(echoIn);
  // Shared vibrato LFO (detune in cents).
  const vib = ctx.createOscillator(); vib.type = 'sine'; vib.frequency.value = 5.3;
  vibGain = ctx.createGain(); vibGain.gain.value = 5;
  vib.connect(vibGain); vib.start();
  // White noise buffer for drums/SFX.
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  built = true;
}
let busFilters = [];
function connectBuses(out) {
  for (const f of busFilters) { try { f.disconnect(); } catch { /* noop */ } f.connect(out); }
}
function freshTrackGain(fadeIn) {
  const old = trackGain;
  trackGain = ctx.createGain();
  trackGain.gain.value = 0;
  trackGain.connect(musicBus);
  connectBuses(trackGain);
  const t = ctx.currentTime;
  trackGain.gain.linearRampToValueAtTime(1, t + fadeIn);
  if (old) {
    old.gain.cancelScheduledValues(t);
    old.gain.setValueAtTime(old.gain.value, t);
    old.gain.linearRampToValueAtTime(0, t + .09);
    setTimeout(() => { try { old.disconnect(); } catch { /* noop */ } }, 250);
  }
}
function noteVoice(ch, midi, t, dur, def) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  const peak = ch === 'bass' ? .26 : ch === 'lead' ? .19 : (def.harmWave === 'tri' ? .12 : .09);
  const rel = Math.min(.05, dur * .3);
  const sustain = peak * .78;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + .008);
  g.gain.linearRampToValueAtTime(sustain, t + Math.min(.09, dur * .4));
  g.gain.setValueAtTime(sustain, Math.max(t + .01, t + dur - rel));
  g.gain.linearRampToValueAtTime(0, t + dur);
  if (ch === 'bass') osc.setPeriodicWave(triWave());
  else if (ch === 'harm' && def.harmWave === 'tri') osc.setPeriodicWave(triWave());
  else osc.setPeriodicWave(pulseWave(ch === 'lead' ? (def.duty ?? .25) : .125));
  osc.frequency.value = freqOf(midi);
  const bus = ch === 'bass' ? bassBus : ch === 'lead' ? leadBus : harmBus;
  osc.connect(g); g.connect(bus);
  if (ch === 'lead') { try { vibGain.connect(osc.detune); } catch { /* noop */ } }
  osc.onended = () => { try { vibGain.disconnect(osc.detune); } catch { /* noop */ } };
  osc.start(t); osc.stop(t + dur + .03);
}
function drumVoice(kind, t) {
  if (kind === 'k') {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(115, t);
    o.frequency.exponentialRampToValueAtTime(43, t + .11);
    g.gain.setValueAtTime(.5, t);
    g.gain.exponentialRampToValueAtTime(.001, t + .17);
    o.connect(g); g.connect(bassBus); o.start(t); o.stop(t + .2);
    return;
  }
  const src = ctx.createBufferSource(); src.buffer = noiseBuf;
  src.playbackRate.value = .9 + Math.random() * .2;
  const f = ctx.createBiquadFilter(), g = ctx.createGain();
  if (kind === 's') { f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = .7; }
  else { f.type = 'highpass'; f.frequency.value = kind === 't' ? 5200 : 6500; }
  const dec = kind === 's' ? .12 : kind === 'o' ? .22 : kind === 't' ? .03 : .05;
  const pk = kind === 's' ? .2 : kind === 't' ? .06 : .09;
  g.gain.setValueAtTime(pk, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dec);
  src.connect(f); f.connect(g); g.connect(kind === 's' ? leadBus : harmBus);
  src.start(t, Math.random() * .4); src.stop(t + dec + .05);
}
function scheduleStep(step, t) {
  const p = cur.parsed, def = p.def;
  const dur = p.stepDur * .96;
  const ev = p.leadEv.get(step); if (ev) noteVoice('lead', ev.midi, t, ev.len * p.stepDur * .96 || dur, def);
  const eb = p.bassEv.get(step); if (eb) noteVoice('bass', eb.midi, t, eb.len * p.stepDur * .96 || dur, def);
  const eh = p.harmEv.get(step); if (eh) noteVoice('harm', eh.midi, t, eh.len * p.stepDur * .96 || dur, def);
  const d = p.drum[step];
  if (d && d !== '.') drumVoice(d, t);
}
function tick() {
  if (!cur || !ctx) return;
  const p = cur.parsed;
  const ahead = ctx.currentTime + .14;
  while (nextTime < ahead) {
    if (!p.loop && stepIdx >= p.steps) break;
    scheduleStep(stepIdx % p.steps, nextTime);
    nextTime += p.stepDur;
    stepIdx++;
  }
  if (!p.loop && stepIdx >= p.steps && ctx.currentTime >= cur.endAt) finishJingle();
}
function startTimer() {
  if (timer) clearInterval(timer);
  timer = setInterval(() => { try { tick(); } catch { /* noop */ } }, 25);
  tick();
}
function stopTimer() {
  if (timer) { clearInterval(timer); timer = null; }
}
function startPlay(id, { isJingle = false, cb = null, prev = null, startStep = 0 } = {}) {
  const p = parseTrack(id);
  if (!p) return;
  freshTrackGain(.08);
  try { echoDelay.delayTime.setTargetAtTime(Math.min(.6, Math.max(.08, p.stepDur * 3)), ctx.currentTime, .05); } catch { /* noop */ }
  try { echoWet.gain.setTargetAtTime(p.def.echo ?? .16, ctx.currentTime, .05); } catch { /* noop */ }
  cur = { id, parsed: p, isJingle, cb, prev, done: false, endAt: 0 };
  stepIdx = startStep;
  nextTime = ctx.currentTime + .06;
  if (!p.loop) cur.endAt = nextTime + p.duration;
  startTimer();
}
function fadeStop() {
  const old = trackGain;
  if (!old || !ctx) return;
  const t = ctx.currentTime;
  try {
    old.gain.cancelScheduledValues(t);
    old.gain.setValueAtTime(old.gain.value, t);
    old.gain.linearRampToValueAtTime(0, t + .16);
  } catch { /* noop */ }
  setTimeout(() => { try { old.disconnect(); } catch { /* noop */ } }, 350);
  trackGain = ctx.createGain(); trackGain.gain.value = 0; trackGain.connect(musicBus); connectBuses(trackGain);
}
function finishJingle() {
  if (!cur || !cur.isJingle || cur.done) return;
  cur.done = true;
  const { cb, prev } = cur;
  const queued = pendingJingle.shift();
  stopTimer();
  if (queued) {
    startPlay(queued.id, { isJingle: true, cb: queued.cb, prev });
  } else if (prev) {
    startPlay(prev.id, { startStep: prev.step || 0 });
  } else {
    fadeStop(); cur = null;
  }
  if (cb) { try { cb(); } catch { /* noop */ } }
}
function ensureCtx() {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return false;
  if (!ctx) { ctx = new AC(); }
  if (!built) buildGraph();
  return true;
}
export const Audio = {
  unlock() {
    try {
      if (!ensureCtx()) return;
      if (!['running', 'closed'].includes(ctx.state)) ctx.resume().catch(() => {});
      if (pendingJingle.length && !cur) {
        const pj = pendingJingle.pop(); pendingJingle = [];
        const prev = hasPendingMusic && pendingMusic ? { id: pendingMusic, step: 0 } : null;
        hasPendingMusic = false; pendingMusic = null;
        startPlay(pj.id, { isJingle: true, cb: pj.cb, prev });
      } else if (hasPendingMusic && !cur) {
        const id = pendingMusic; hasPendingMusic = false; pendingMusic = null;
        if (id) startPlay(id);
      }
    } catch { /* never throw */ }
  },
  // mode 1: a battle or a shop replaces the loop, and the loop's place is kept. mode 2: the field asks for its loop again.
  music(id, mode) {
    try {
      if (id == null) {
        left = null; hasPendingMusic = false; pendingMusic = null; pendingJingle = [];
        if (cur && cur.isJingle) { stopTimer(); fadeStop(); cur = null; }
        else if (cur) { stopTimer(); fadeStop(); cur = null; }
        return;
      }
      if (!TRACKS[id]) return;
      if (mode == 1) left = cur && (cur.isJingle ? cur.prev : { id: cur.id, step: stepIdx % cur.parsed.steps });
      const back = mode == 2 && left && left.id == id, startStep = back ? left.step : 0; if (mode == 2) left = null;
      if (cur && !cur.isJingle && cur.id === id) return;
      // A jingle plays to its end, then goes to the field's loop.
      if (mode == 2 && cur && cur.isJingle) { if (back || !cur.prev || cur.prev.id != id) cur.prev = { id, step: startStep }; return; }
      hasPendingMusic = true; pendingMusic = id;
      if (!ctx || !built) return; // starts on unlock
      hasPendingMusic = false; pendingMusic = null;
      if (cur && cur.isJingle) { stopTimer(); cur = null; pendingJingle = []; }
      startPlay(id, { startStep });
    } catch { /* safe no-op */ }
  },
  // alone: no loop returns after the jingle.
  jingle(id, cb, alone) {
    try {
      if (!TRACKS[id]) { if (cb) { try { cb(); } catch { /* noop */ } } return; }
      if (!ctx || !built) { pendingJingle = [{ id, cb: cb || null }]; return; }
      if (!['running', 'closed'].includes(ctx.state)) ctx.resume().catch(() => {});
      if (cur && cur.isJingle) { pendingJingle.push({ id, cb: cb || null }); return; }
      const prev = cur && !alone ? { id: cur.id, step: stepIdx % cur.parsed.steps } : null;
      startPlay(id, { isJingle: true, cb: cb || null, prev });
    } catch { if (cb) { try { cb(); } catch { /* noop */ } } }
  },
  dbg: () => cur && [cur.id, stepIdx % cur.parsed.steps],
  sfx(id) {
    try {
      if (!ctx || !built || ctx.state !== 'running') return;
      playSfx(id, ctx.currentTime);
    } catch { /* safe no-op */ }
  },
  setVolume(music01, sfx01) {
    try {
      if (typeof music01 === 'number') volMusic = clamp01(music01);
      if (typeof sfx01 === 'number') volSfx = clamp01(sfx01);
      if (built) {
        const t = ctx.currentTime;
        musicBus.gain.setTargetAtTime(gainOf(volMusic) * .9, t, .03);
        sfxBus.gain.setTargetAtTime(gainOf(volSfx), t, .03);
      }
    } catch { /* safe no-op */ }
  },
  suspend() { try { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); } catch { /* noop */ } },
  resume() { try { if (ctx && !['running', 'closed'].includes(ctx.state)) ctx.resume().catch(() => {}); } catch { /* noop */ } },
};
// ---- SFX (all procedural, original) ----
export const SFX_IDS = ['cursor','confirm','cancel','error','text','step_stairs','door','chest','hit','crit','miss','hurt','enemy_die','boss_die','fire','ice','bolt','wind','quake','holy','dark','heal','buff','debuff','poison','revive','flee','encounter','save','buy','bell','ship_horn','boom'];
function toneAt(t, { type = 'square', f0 = 440, f1 = null, dur = .15, gain = .15, dest = null, duty = null }) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  if (duty != null) o.setPeriodicWave(pulseWave(duty)); else o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 != null) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(dest || sfxBus);
  o.start(t); o.stop(t + dur + .03);
  return o;
}
function noiseAt(t, { dur = .2, gain = .15, type = 'bandpass', f0 = 1800, f1 = null, q = .8 } = {}) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = type; f.frequency.setValueAtTime(f0, t); f.Q.value = q;
  if (f1 != null) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfxBus);
  s.start(t, Math.random() * .5); s.stop(t + dur + .05);
}
const N = m => freqOf(m);
function playSfx(id, t) {
  switch (id) {
    case 'cursor': toneAt(t, { f0: 880, dur: .05, gain: .1 }); break;
    case 'confirm': toneAt(t, { f0: N(67), dur: .07, gain: .14 }); toneAt(t + .07, { f0: N(76), dur: .12, gain: .14 }); break;
    case 'cancel': toneAt(t, { f0: N(64), f1: N(57), dur: .14, gain: .13 }); break;
    case 'error': toneAt(t, { f0: 165, dur: .09, gain: .16 }); toneAt(t + .1, { f0: 155, dur: .14, gain: .16 }); break;
    case 'text': toneAt(t, { type: 'triangle', f0: 1500, dur: .025, gain: .035 }); break;
    case 'step_stairs': for (let i = 0; i < 3; i++) { noiseAt(t + i * .09, { dur: .05, gain: .09, type: 'bandpass', f0: 700 + i * 250 }); toneAt(t + i * .09, { type: 'triangle', f0: 300 + i * 120, dur: .05, gain: .07 }); } break;
    case 'door': noiseAt(t, { dur: .35, gain: .1, type: 'lowpass', f0: 900, f1: 300 }); toneAt(t + .3, { type: 'sine', f0: 140, f1: 80, dur: .12, gain: .16 }); break;
    case 'chest': [72, 76, 79, 84].forEach((m, i) => toneAt(t + i * .09, { type: 'triangle', f0: N(m), dur: .22, gain: .13 })); break;
    case 'hit': noiseAt(t, { dur: .1, gain: .2, type: 'bandpass', f0: 1200 }); toneAt(t, { f0: 320, f1: 85, dur: .12, gain: .18 }); break;
    case 'crit': noiseAt(t, { dur: .18, gain: .26, type: 'highpass', f0: 1200 }); toneAt(t, { f0: 1300, f1: 280, dur: .18, gain: .2 }); toneAt(t, { f0: 300, f1: 70, dur: .2, gain: .22 }); break;
    case 'miss': noiseAt(t, { dur: .18, gain: .08, type: 'bandpass', f0: 600, f1: 2400, q: 1.4 }); break;
    case 'hurt': toneAt(t, { type: 'sawtooth', f0: 230, f1: 95, dur: .2, gain: .16 }); noiseAt(t, { dur: .12, gain: .1, type: 'lowpass', f0: 1400 }); break;
    case 'enemy_die': [76, 71, 67, 60].forEach((m, i) => toneAt(t + i * .07, { f0: N(m), dur: .09, gain: .14 })); break;
    case 'boss_die': toneAt(t, { f0: 220, f1: 40, dur: 1, gain: .22 }); noiseAt(t, { dur: .8, gain: .18, type: 'lowpass', f0: 1600, f1: 200 }); [64, 60, 55, 48].forEach((m, i) => toneAt(t + .25 + i * .16, { f0: N(m), dur: .2, gain: .15 })); break;
    case 'fire': noiseAt(t, { dur: .45, gain: .18, type: 'lowpass', f0: 500, f1: 2600 }); noiseAt(t + .06, { dur: .3, gain: .1, type: 'bandpass', f0: 3200, q: 2 }); break;
    case 'ice': [88, 93, 98].forEach((m, i) => toneAt(t + i * .05, { type: 'sine', f0: N(m), dur: .18, gain: .1 })); noiseAt(t, { dur: .2, gain: .09, type: 'highpass', f0: 4000 }); break;
    case 'bolt': toneAt(t, { type: 'sawtooth', f0: 1800, f1: 220, dur: .22, gain: .15 }); noiseAt(t, { dur: .18, gain: .14, type: 'highpass', f0: 2500 }); break;
    case 'wind': noiseAt(t, { dur: .6, gain: .09, type: 'bandpass', f0: 500, f1: 1600, q: 1.2 }); break;
    case 'quake': toneAt(t, { type: 'sine', f0: 65, f1: 30, dur: .6, gain: .3 }); noiseAt(t, { dur: .5, gain: .16, type: 'lowpass', f0: 500, f1: 120 }); break;
    case 'holy': [79, 84, 91].forEach((m, i) => toneAt(t + i * .08, { type: 'sine', f0: N(m), dur: .5, gain: .11 })); break;
    case 'dark': toneAt(t, { type: 'sawtooth', f0: N(60), f1: N(54), dur: .5, gain: .1 }); toneAt(t, { type: 'sine', f0: N(48), dur: .5, gain: .14 }); break;
    case 'heal': [72, 76, 79].forEach((m, i) => toneAt(t + i * .09, { type: 'triangle', f0: N(m), dur: .25, gain: .1 })); break;
    case 'buff': [64, 71, 76, 79].forEach((m, i) => toneAt(t + i * .06, { f0: N(m), dur: .12, gain: .11 })); break;
    case 'debuff': [71, 68, 64, 59].forEach((m, i) => toneAt(t + i * .07, { f0: N(m), f1: N(m - 2), dur: .12, gain: .1 })); break;
    case 'poison': [0, 1, 2].forEach(i => toneAt(t + i * .1, { type: 'sine', f0: 500 - i * 90, f1: 380 - i * 70, dur: .1, gain: .1 })); break;
    case 'revive': [67, 72, 76, 84].forEach((m, i) => toneAt(t + i * .09, { type: 'triangle', f0: N(m), dur: .35, gain: .12 })); break;
    case 'flee': noiseAt(t, { dur: .3, gain: .12, type: 'bandpass', f0: 800, f1: 3200, q: 1.5 }); [72, 76, 79].forEach((m, i) => toneAt(t + i * .05, { f0: N(m), dur: .08, gain: .09 })); break;
    case 'encounter': noiseAt(t, { dur: .4, gain: .16, type: 'bandpass', f0: 2600, f1: 500, q: 1.6 }); toneAt(t + .18, { f0: N(57), dur: .3, gain: .16 }); toneAt(t + .18, { f0: N(64), dur: .3, gain: .13 }); toneAt(t + .18, { f0: N(69), dur: .3, gain: .13 }); break;
    case 'save': toneAt(t, { type: 'sine', f0: N(79), dur: .3, gain: .11 }); toneAt(t + .12, { type: 'sine', f0: N(86), dur: .45, gain: .11 }); break;
    case 'buy': toneAt(t, { type: 'sine', f0: N(83), dur: .09, gain: .13 }); toneAt(t + .09, { type: 'sine', f0: N(88), dur: .25, gain: .13 }); break;
    case 'bell': [660, 990, 1320, 1760].forEach((f, i) => toneAt(t, { type: 'sine', f0: f, dur: 1.2 - i * .18, gain: .12 / (i + 1) })); break;
    case 'ship_horn': toneAt(t, { type: 'triangle', f0: 196, dur: .8, gain: .17 }); toneAt(t, { type: 'triangle', f0: 147, dur: .8, gain: .15 }); break;
    case 'boom': noiseAt(t, { dur: .7, gain: .28, type: 'lowpass', f0: 2200, f1: 150 }); toneAt(t, { type: 'sine', f0: 95, f1: 32, dur: .6, gain: .3 }); break;
    default: break;
  }
}



