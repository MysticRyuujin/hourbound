// Converter: hand-written scores in tools/audio_score.mjs -> TRACKS block
// in src/audio.js. Run: node tools/audio_build.mjs
// Durations in the score are 16th notes. grid 2 tracks quantise to eighth
// steps; grid 4 tracks keep 16th steps. The converter only expands the
// written notes onto the tracker grid and encodes them. It composes
// nothing: every pitch and rhythm comes from the score file.
import { readFileSync, writeFileSync } from 'node:fs';
import { SCORE } from './audio_score.mjs';

const ALPHA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function noteMidi(name) {
  const m = name.match(/^([A-G])(#|b)?(-?\d)$/);
  if (!m) throw new Error('bad note ' + name);
  let pc = PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return (Number(m[3]) + 1) * 12 + pc;
}
export function chordRootPc(sym) {
  const m = sym.match(/^([A-G])(#|b)?/);
  if (!m) throw new Error('bad chord ' + sym);
  return (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
}
export function chordThird(sym) {
  return sym.includes('m') && !sym.includes('maj') ? 3 : 4;
}
// Parse one voice ("D4:2 A4:2 | R:4 ...") into bars of [midi|-1, dur16] pairs.
export function parseVoice(str, ctx) {
  return str.split('|').map((bar, bi) => {
    const toks = bar.trim().split(/\s+/).filter(Boolean);
    return toks.map(tok => {
      const m = tok.match(/^(R|[A-G](?:#|b)?-?\d+):(\d+)$/);
      if (!m) throw new Error(ctx + ' bar ' + (bi + 1) + ' bad token ' + tok);
      return [m[1] === 'R' ? -1 : noteMidi(m[1]), Number(m[2])];
    });
  });
}
export function parseChords(str) {
  return str.split('|').map(s => s.trim()).filter(Boolean);
}
export function stepsPerBarOf(t) {
  const grid = t.grid ?? 2;
  return t.spb ?? t.beats * grid;
}
function expandSection(id, secName, sec, t) {
  const grid = t.grid ?? 2;
  const stepUnits = 4 / grid;
  const spb = stepsPerBarOf(t);
  const units = spb * stepUnits;
  const chords = parseChords(sec.chords);
  const out = {};
  for (const voice of ['lead', 'bass', 'harm']) {
    const bars = parseVoice(sec[voice], id + '.' + secName + '.' + voice);
    if (bars.length !== chords.length) {
      throw new Error(id + '.' + secName + '.' + voice + ' bars ' + bars.length + ' != chords ' + chords.length);
    }
    const steps = [];
    bars.forEach((bar, bi) => {
      const sum = bar.reduce((a, [, d]) => a + d, 0);
      if (sum !== units) {
        throw new Error(id + '.' + secName + '.' + voice + ' bar ' + (bi + 1) + ' (' + chords[bi] + ') sums to ' + sum + ', want ' + units + ': ' + sec[voice].split('|')[bi]);
      }
      for (const [midi, dur] of bar) {
        if (dur % stepUnits !== 0) throw new Error(id + '.' + secName + '.' + voice + ' bar ' + (bi + 1) + ' dur ' + dur + ' not on grid ' + grid);
        const n = dur / stepUnits;
        steps.push(midi);
        for (let i = 1; i < n; i++) steps.push(midi === -1 ? -1 : -2);
      }
    });
    out[voice] = steps;
  }
  const drumBars = sec.drum.split('|').map(s => s.trim());
  if (drumBars.length !== chords.length) throw new Error(id + '.' + secName + '.drum bars ' + drumBars.length + ' != chords ' + chords.length);
  drumBars.forEach((b, bi) => {
    if (b.length !== spb) throw new Error(id + '.' + secName + '.drum bar ' + (bi + 1) + ' length ' + b.length + ', want ' + spb + ': ' + b);
    if (!/^[.kstho]+$/.test(b)) throw new Error(id + '.' + secName + '.drum bar ' + (bi + 1) + ' bad char: ' + b);
  });
  out.drum = drumBars.join('');
  out.chords = chords;
  return out;
}
function encodeSteps(steps, base, ctx) {
  return steps.map(v => {
    if (v === -1) return '.';
    if (v === -2) return '-';
    const idx = v - base;
    if (idx < 0 || idx >= ALPHA.length) throw new Error(ctx + ' midi ' + v + ' out of encode range for base ' + base);
    return ALPHA[idx];
  }).join('');
}
const pickBase = (min, preferred) => min >= preferred ? preferred : 36;
export function buildTracks() {
  const tracks = {};
  for (const [id, t] of Object.entries(SCORE)) {
    const parts = { lead: [], bass: [], harm: [], drum: [] };
    for (const secName of t.form) {
      const sec = t.sections[secName];
      if (!sec) throw new Error(id + ' missing section ' + secName);
      const ex = expandSection(id, secName, sec, t);
      for (const v of ['lead', 'bass', 'harm']) parts[v].push(...ex[v]);
      parts.drum.push(ex.drum);
    }
    parts.drum = parts.drum.join('');
    const minOf = a => Math.min(...a.filter(v => v >= 0));
    const leadBase = pickBase(minOf(parts.lead), 48);
    const harmBase = pickBase(minOf(parts.harm), 48);
    const bassBase = 24;
    const lens = ['lead', 'bass', 'harm'].map(v => parts[v].length);
    if (!lens.every(n => n === lens[0]) || parts.drum.length !== lens[0]) throw new Error(id + ' expanded length mismatch ' + lens.join(',') + ' drum ' + parts.drum.length);
    tracks[id] = {
      bpm: t.bpm, beats: t.beats,
      ...(t.grid && t.grid !== 2 ? { grid: t.grid } : {}),
      ...(t.spb ? { spb: t.spb } : {}),
      loop: t.loop !== false,
      ...(t.duty ? { duty: t.duty } : {}),
      ...(t.echo ? { echo: t.echo } : {}),
      ...(t.harmWave ? { harmWave: t.harmWave } : {}),
      leadBase, bassBase, harmBase,
      lead: encodeSteps(parts.lead, leadBase, id + '.lead'),
      bass: encodeSteps(parts.bass, bassBase, id + '.bass'),
      harm: encodeSteps(parts.harm, harmBase, id + '.harm'),
      drum: parts.drum,
    };
  }
  return tracks;
}
if (process.argv[1] && process.argv[1].endsWith('audio_build.mjs')) {
  const tracks = buildTracks();
  const lines = Object.entries(tracks).map(([id, t]) => '  ' + JSON.stringify(id) + ': ' + JSON.stringify(t));
  const block = 'export const TRACKS = {\n' + lines.join(',\n') + '\n};';
  const path = new URL('../src/audio.js', import.meta.url).pathname;
  let src = readFileSync(path, 'utf8');
  if (src.includes('/*__TRACKS__*/')) src = src.replace('/*__TRACKS__*/', block);
  else if (/export const TRACKS = \{[\s\S]*?\n\};/.test(src)) src = src.replace(/export const TRACKS = \{[\s\S]*?\n\};/, block);
  else throw new Error('TRACKS placeholder/block not found in src/audio.js');
  writeFileSync(path, src);
  for (const [id, t] of Object.entries(tracks)) {
    const spb = t.spb ?? t.beats * (t.grid ?? 2);
    const bars = t.lead.length / spb;
    const dur = bars * t.beats * 60 / t.bpm;
    console.log(id.padEnd(13), 'bars=' + bars, 'steps=' + t.lead.length, 'dur=' + dur.toFixed(2) + 's', t.loop ? '' : '(jingle)');
  }
  console.log('wrote TRACKS:', Object.keys(tracks).length, 'tracks, src/audio.js bytes:', src.length);
}
