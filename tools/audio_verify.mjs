// Verifies src/audio.js against the hand-written scores in
// tools/audio_score.mjs: parses all tracks, checks channel lengths, note
// ranges, bar counts, chord roots, strong-beat consonance (onsets, and
// sounding notes as a report), the clock motif head, rhythm variety,
// leap resolution and one climax note per section. Prints each lead
// melody as a contour. Renders WAVs into art/out/audio/ and measures
// peak/RMS for every track. Run: node tools/audio_verify.mjs
import { statSync, mkdirSync, writeFileSync } from 'node:fs';
import { TRACKS, parseTrack, trackInfo, renderTrack, Audio, SFX_IDS } from '../src/audio.js';
import { SCORE } from './audio_score.mjs';
import { parseVoice, parseChords, noteMidi } from './audio_build.mjs';

const MUSIC = ['title','prologue','overworld','overworld2','town','castle','shop','dungeon','crypt','volcano','ice','sunken','orrery','ship','airship','battle','boss','fiend','odile','final','gameover','ending'];
const LONG32 = ['title', 'overworld', 'battle', 'town'];
const JINGLES = ['victory', 'levelup', 'inn', 'fanfare_item', 'hour'];
const SFX = ['cursor','confirm','cancel','error','text','step_stairs','door','chest','hit','crit','miss','hurt','enemy_die','boss_die','fire','ice','bolt','wind','quake','holy','dark','heal','buff','debuff','poison','revive','flee','encounter','save','buy','bell','ship_horn','boom'];
const RENDER = ['title', 'overworld', 'town', 'battle', 'volcano', 'odile', 'final', 'ending'];
const fail = msg => { throw new Error('FAIL: ' + msg); };
const ok = (cond, msg) => { if (!cond) fail(msg); };
const NAME = m => ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);

for (const id of [...MUSIC, ...JINGLES]) ok(TRACKS[id], 'missing track ' + id);
for (const id of SFX) ok(SFX_IDS.includes(id), 'missing SFX ' + id);
ok(SFX_IDS.length === SFX.length, 'SFX count ' + SFX_IDS.length + ' != ' + SFX.length);
ok(Object.keys(SCORE).length === Object.keys(TRACKS).length, 'score/track count mismatch');

// ---- structural checks + consonance + contour data ----
const CONS = new Set([0, 3, 4, 7, 8, 9]);
const onsetAt = (arr, i) => arr[i] >= 0 ? arr[i] : -1;
function soundingAt(arr, i) {
  for (let j = i; j >= 0; j--) {
    if (arr[j] >= 0) return arr[j];
    if (arr[j] === -1) return -1;
  }
  return -1;
}
function leadOnsets(p) {
  const out = [];
  for (const [step, ev] of p.leadEv) out.push({ step, midi: ev.midi, len16: ev.len * (4 / p.grid) });
  return out.sort((a, b) => a.step - b.step);
}
console.log('id bars dur(s) clash strongBeats soundClash');
let totalClash = 0;
const leapFlags = [], climaxFlags = [], rhythmFlags = [], soundFlags = [];
for (const id of Object.keys(TRACKS)) {
  const def = TRACKS[id], p = parseTrack(id);
  ok(p, 'parse ' + id);
  const lens = ['lead', 'bass', 'harm', 'drum'].map(k => def[k].length);
  ok(lens.every(n => n === lens[0]), id + ' channel lengths ' + lens.join(','));
  ok(p.steps % p.stepsPerBar === 0, id + ' steps not whole bars');
  const ranges = { lead: [48, 90], bass: [28, 62], harm: [40, 84] };
  let mn = 999, mx = 0;
  for (const ch of ['lead', 'bass', 'harm']) for (const v of p[ch]) {
    if (v < 0) continue;
    ok(v >= ranges[ch][0] && v <= ranges[ch][1], id + ' ' + ch + ' note out of range: ' + v);
    mn = Math.min(mn, v); mx = Math.max(mx, v);
  }
  ok([...def.drum].every(c => '.kstho'.includes(c)), id + ' bad drum char');
  if (MUSIC.includes(id)) {
    ok(p.loop, id + ' music must loop');
    ok(p.bars >= (LONG32.includes(id) ? 32 : 16), id + ' bars ' + p.bars + ' below minimum');
  } else {
    ok(!p.loop, id + ' jingle must not loop');
  }
  let clash = 0, strong = 0, soundClash = 0, soundStrong = 0;
  for (let b = 0; b < p.bars; b++) for (const s of [0, p.stepsPerBar / 2]) {
    const i = b * p.stepsPerBar + s;
    const L = onsetAt(p.lead, i), B = onsetAt(p.bass, i);
    if (L >= 0 && B >= 0) {
      strong++;
      if (!CONS.has(((L - B) % 12 + 12) % 12)) clash++;
    }
    const LS = soundingAt(p.lead, i), BS = soundingAt(p.bass, i);
    if (LS >= 0 && BS >= 0) {
      soundStrong++;
      const iv = ((LS - BS) % 12 + 12) % 12;
      if (!CONS.has(iv)) { soundClash++; soundFlags.push(id + ' bar ' + (b + 1) + ' step ' + s + ': ' + NAME(LS) + ' over ' + NAME(BS) + ' iv' + iv); }
    }
  }
  totalClash += clash;
  console.log(id.padEnd(13), String(p.bars).padStart(3), p.duration.toFixed(1).padStart(7), String(clash).padStart(5), String(strong).padStart(6), String(soundClash).padStart(7), '  ' + mn + '-' + mx);
  ok(clash === 0, id + ' strong-beat onset clashes: ' + clash);
  // Rhythm variety: at least three distinct lead durations in music tracks.
  const ons = leadOnsets(p);
  if (MUSIC.includes(id)) {
    const durs = new Set(ons.map(o => o.len16));
    if (durs.size < 3) rhythmFlags.push(id + ' only durations ' + [...durs].join(','));
  }
  // Leaps of 6+ semitones must turn back: the next interval may not
  // continue in the same direction or stay on the same pitch. (The
  // clock motif fifth turns back by a third, which is idiomatic.)
  for (let i = 1; i + 1 < ons.length; i++) {
    const iv = ons[i].midi - ons[i - 1].midi;
    if (Math.abs(iv) >= 6) {
      const nx = ons[i + 1].midi - ons[i].midi;
      if (nx === 0 || Math.sign(nx) === Math.sign(iv)) {
        leapFlags.push(id + ' bar ' + (Math.floor(ons[i].step / p.stepsPerBar) + 1) + ': ' + NAME(ons[i - 1].midi) + '->' + NAME(ons[i].midi) + ' (' + iv + ') then ' + NAME(ons[i + 1].midi) + ' (' + nx + ')');
      }
    }
  }
  // Contour print: lead onsets per bar with 16th durations.
  const byBar = [];
  for (let b = 0; b < p.bars; b++) byBar.push([]);
  for (const o of ons) byBar[Math.floor(o.step / p.stepsPerBar)].push(NAME(o.midi) + ':' + o.len16);
  console.log('contour ' + id + ': ' + byBar.map(x => x.join(' ')).join(' | '));
}
// ---- chord roots + one climax note per section (from the score) ----
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const rootPc = sym => { const m = sym.match(/^([A-G])(#|b)?/); return (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12; };
for (const [id, t] of Object.entries(SCORE)) {
  const p = parseTrack(id);
  let bar = 0;
  const seenSecs = new Set();
  for (const secName of t.form) {
    const sec = t.sections[secName];
    const chords = parseChords(sec.chords);
    chords.forEach((ch, bi) => {
      const bass0 = onsetAt(p.bass, bar * p.stepsPerBar);
      ok(bass0 >= 0, id + ' bar ' + (bar + 1) + ' bass rest on downbeat');
      ok(((bass0 % 12) + 12) % 12 === rootPc(ch), id + ' bar ' + (bar + 1) + ' bass root ' + NAME(bass0) + ' != chord ' + ch);
      bar++;
    });
    if (seenSecs.has(secName) || !MUSIC.includes(id)) continue;
    seenSecs.add(secName);
    const leadBars = parseVoice(sec.lead, id + '.' + secName);
    const notes = leadBars.flatMap(b => b.filter(([m]) => m >= 0).map(([m]) => m));
    if (!notes.length) continue;
    const mx = Math.max(...notes);
    const count = notes.filter(m => m === mx).length;
    if (count !== 1) climaxFlags.push(id + '.' + secName + ' climax ' + NAME(mx) + ' x' + count);
  }
  ok(bar === p.bars, id + ' score bars ' + bar + ' != parsed ' + p.bars);
}
ok(totalClash === 0, 'total onset clashes');
// ---- clock motif head (first five lead notes, first bar) ----
for (const id of ['title', 'odile', 'final', 'ending']) {
  const p = parseTrack(id);
  const notes = [];
  for (let i = 0; i < p.stepsPerBar; i++) if (p.lead[i] >= 0) notes.push(p.lead[i] - p.lead[0]);
  ok(notes.length === 5, id + ' motif note count ' + notes.length);
  ok(notes[0] === 0 && notes[1] === 7 && (notes[2] === 4 || notes[2] === 3) && notes[3] === 2 && notes[4] === 0, id + ' motif contour ' + notes.join(','));
  console.log('motif', id, notes.join(','));
}
// ---- style structure: grids, fiend meter, final sections, jingle lengths ----
for (const id of ['battle', 'boss', 'volcano', 'final', 'orrery']) ok(trackInfo(id).grid === 4, id + ' must be on the 16th grid');
ok(parseTrack('fiend').stepsPerBar === 14, 'fiend must be 7/8 (14 16ths per bar)');
ok(SCORE.final.form.join(',') === 'Intro,Theme,Break,Theme2,Climax,Theme2', 'final form Intro/Theme/Break/Theme2/Climax/Theme2');
for (const secName of ['Intro', 'Break']) {
  const sec = SCORE.final.sections[secName];
  ok(/^[t.\s|]+$/.test(sec.drum), 'final ' + secName + ' drums must be ticking only');
  ok(/^(R:\d+\s*\|?\s*)+$/.test(sec.harm.trim()), 'final ' + secName + ' motif must be alone (harm rests)');
}
const durOf = id => trackInfo(id).duration;
ok(durOf('victory') <= 7.2, 'victory total ' + durOf('victory'));
ok(durOf('victory') / 2 >= 3.0 && durOf('victory') / 2 <= 4.0, 'victory fanfare half ' + durOf('victory') / 2);
ok(durOf('hour') >= 4.5 && durOf('hour') <= 5.5, 'hour dur ' + durOf('hour'));
ok(durOf('levelup') >= 1.5 && durOf('levelup') <= 2.0, 'levelup dur ' + durOf('levelup'));
ok(durOf('fanfare_item') >= 1.5 && durOf('fanfare_item') <= 2.0, 'fanfare_item dur ' + durOf('fanfare_item'));
ok(durOf('inn') >= 3.5 && durOf('inn') <= 4.5, 'inn dur ' + durOf('inn'));
console.log('jingles: victory=' + durOf('victory').toFixed(2) + 's (fanfare ' + (durOf('victory') / 2).toFixed(2) + 's) hour=' + durOf('hour').toFixed(2) + ' levelup=' + durOf('levelup').toFixed(2) + ' fanfare_item=' + durOf('fanfare_item').toFixed(2) + ' inn=' + durOf('inn').toFixed(2));
// ---- composer revision flags (must be clean) ----
console.log('sounding strong-beat clashes (report): ' + soundFlags.length);
for (const f of soundFlags) console.log('  sound-clash ' + f);
console.log('rhythm flags: ' + JSON.stringify(rhythmFlags));
console.log('leap flags: ' + leapFlags.length);
for (const f of leapFlags) console.log('  leap ' + f);
console.log('climax flags: ' + climaxFlags.length);
for (const f of climaxFlags) console.log('  climax ' + f);
ok(rhythmFlags.length === 0, 'rhythm variety: ' + rhythmFlags.join('; '));
ok(leapFlags.length === 0, 'unresolved leaps: ' + leapFlags.join('; '));
ok(climaxFlags.length === 0, 'climax repeats: ' + climaxFlags.join('; '));
// API safety without Web Audio (Node): nothing may throw.
Audio.music('title'); Audio.unlock(); Audio.sfx('hit'); Audio.sfx('nope');
Audio.setVolume(.5, .5); Audio.suspend(); Audio.resume();
let cbDone = false;
Audio.jingle('victory', () => { cbDone = true; });
Audio.music(null); Audio.music('nope');
console.log('no-WebAudio API calls: ok (jingle cb pending =', cbDone + ')');
// ---- render + measure every track; write WAV subset ----
function encodeWav(samples, sr) {
  const n = samples.length, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  return buf;
}
const outDir = new URL('../art/out/audio/', import.meta.url).pathname;
mkdirSync(outDir, { recursive: true });
const metrics = {};
for (const id of Object.keys(TRACKS)) {
  const sr = 22050;
  const buf = renderTrack(id, sr);
  ok(buf.length > sr / 2, id + ' render too short');
  ok(buf.peak <= .99, id + ' peak clipping: ' + buf.peak);
  ok(buf.rms > .02, id + ' render too quiet rms=' + buf.rms.toFixed(4));
  metrics[id] = { duration: +buf.duration.toFixed(2), peak: +buf.peak.toFixed(4), rms: +buf.rms.toFixed(4), bars: trackInfo(id).bars };
  console.log('wav ' + id.padEnd(13), 'peak=' + buf.peak.toFixed(3), 'rms=' + buf.rms.toFixed(3), 'dur=' + buf.duration.toFixed(1) + 's');
  if (RENDER.includes(id) || id === 'victory' || id === 'hour') writeFileSync(outDir + id + '.wav', encodeWav(buf, sr));
}
writeFileSync(outDir + 'metrics.json', JSON.stringify(metrics, null, 2) + '\n');
const size = statSync(new URL('../src/audio.js', import.meta.url).pathname).size;
console.log('src/audio.js bytes:', size);
ok(size <= 60000, 'audio.js over 60KB: ' + size);
console.log('ALL CHECKS PASSED');
