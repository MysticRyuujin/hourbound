import { loadArt, g, IMG, VW, VH, text, fill, win, cell, GOLD, DIM, WHITE, wrapText } from './gfx.js';
import { start, push, pop, frame, wait, choose, fadeTo, tick, opt, hit, takeTap, flush, layers, say, press, release, modal } from './ui.js';
import { CLASSES } from './data.js';
import { newChar } from './core.js';
import { freshState, loadFrom, decode, getOpt } from './save.js';
import { playField } from './field.js';
import { PROLOGUE } from './story.js';
import { options, applyOpt, codeBox, portrait } from './menu.js';
import { Audio } from './audio.js';
import { ART } from './art.gen.js';

const NAMES = ['Rowan', 'Tamsin', 'Bram', 'Isolde', 'Piers', 'Wilhel', 'Edda', 'Corin', 'Maren', 'Oswin', 'Linnet', 'Hale'];
const HELP = [
  'Arrow keys or WASD to move, Shift to run. You can also tap where you want to go. Gamepads work too.|Z, Enter or Space to talk and confirm. X or Esc to cancel. M, C or Tab for the menu.',
  'Doors with signs are shops. The menu shows your next goal.',
  "In battle, give everyone an order and the round plays out. Hold confirm to speed it up.|Fire hurts rot and ice. Lightning hurts metal and things that swim. Holy light hurts the dead.|Weapons do half damage to the back row while the front row stands. Bows and magic do full damage.|Healing hurts the undead. Press left while picking a target to aim at them.|When a boss glows and readies a move, Guard. It blocks most of the blow.",
  'Once per battle the Stopped Watch can REWIND the last round.|The Hours you win take turns on the dial. They help the foes too.',
  "Save from the menu in towns and on the open road, or at a clock altar. If the browser can't save, copy the letter. The Journal has the letter too.",
];
async function title() {
  Audio.music('title'); const L = push({ full: 1, draw() {
    g.drawImage(IMG.title, 0, 0);
    // The great hand twitches, but never moves on.
    const y = 14 + Math.sin(tick / 70) * 1.5; g.drawImage(IMG.logo, 40, Math.round(y)); text('A tale of the stopped sun', VW / 2, y + 52, '#e8e2ff', .5);
    for (let i = 0; i < 22; i++) { const x = (i * 73 + tick * (.05 + i % 3 * .03)) % 330 - 5, yy = 60 + (i * 47) % 130 + Math.sin(tick / 40 + i) * 4; g.globalAlpha = .25 + .25 * Math.sin(tick / 30 + i * 2); g.fillStyle = '#ffe9b0'; g.fillRect(x, yy, 1 + i % 2, 1 + i % 2); } g.globalAlpha = 1; text('v1.0.1 build __BUILD__', VW - 3, 3, '#4a4680', 1);
  } });
  await fadeTo(0, 40);
  try { for (;;) {
    const s = loadFrom('save'), a = loadFrom('auto'), w = loadFrom('won'), rows = [], acts = []; const add = (t, f, d) => { rows.push({ t, d }); acts.push(f); };
    if (s) add('Continue', () => s, 'Continue from your last save.'); if (a) add('Last footprint', () => a, 'Go back to the last place you entered.'); if (w) add('After the end', () => w, 'Walk the world after the ending.'); add('New journey', 'new', 'Start a new game.'); add('Letter', 'code', 'Load a ratspeak letter.'); add('How to play', 'help'); add('Options', 'opt');
    const k = await choose(rows, { x: 18, y: 214 - 13 * rows.length - 11, w: 116, cancel: false }); const f = acts[k];
    if (f == 'help') { for (const h of HELP) await say(h); continue; } if (f == 'opt') { await options(); continue; } if (f == 'code') { const c = await codeBox('A letter in ratspeak', 'Paste your letter here.'); if (!c) continue; return decode(c); }
    if (f == 'new') { const G = await create(); if (G) return G; await fadeTo(0, 12); continue; } return f();
  } } finally { await fadeTo(1, 20); pop(L); }
}
async function create() {
  let hard = 0; const pick = [0, 1, 3, 4], names = []; const pool = [...NAMES].sort(() => Math.random() - .5); for (let i = 0; i < 4; i++) names[i] = pool[i];
  let i = 0, end = 0; const sel = [0, 1, 3, 4]; let cur = 0;
  const L = push({ full: 1, draw() { fill('#0b0c22'); win(4, 4, 312, 20); text('Choose four travellers', VW / 2, 10, GOLD, .5); for (let k = 0; k < 4; k++) { const x = 4 + k * 78; win(x, 26, 76, 108); const c = pick[k]; if (k > i) { g.fillStyle = '#4a4d6e'; g.fillRect(x + 13, 32, 50, 50); g.fillStyle = '#16183a'; g.fillRect(x + 14, 33, 48, 48); g.save(); g.translate(x + 38, 45); g.scale(3, 3); text('?', 0, 0, '#5a5e88', .5); g.restore(); continue; } portrait(c)(x + 14, 33); text(names[k], x + 38, 86, k == i ? GOLD : WHITE, .5); text(CLASSES[c].n, x + 38, 98, DIM, .5); if (k == i) cell(IMG.battlers, tick % 40 < 20 ? 0 : 4, c, 24, 32, x + 26, 104); } } });
  await fadeTo(0, 12);
  try { while (i < 5) {
    if (i < 0) return null;
    if (i == 4) { const r = await choose([{ t: 'Begin the journey', d: 'Normal difficulty.' }, { t: 'Begin a hard journey', d: 'Tougher foes.' }, 'Choose again', 'New names'], { x: 80, y: 145, w: 160, sel: end }); end = r == 3 ? 3 : 0; if (r == 0 || r == 1) { hard = r; break; } if (r == 3) { pool.sort(() => Math.random() - .5); for (let k = 0; k < 4; k++) names[k] = pool[k]; continue; } i = r == 2 ? 0 : 3; continue; }
    const now = i; const r = await choose(CLASSES.slice(0, 6).map(c => ({ t: c.n, d: c.d })), { x: 60, y: 140, w: 200, cols: 2, sel: pick[i], onSel: s => { pick[now] = s; } }); if (r < 0) { i--; continue; } pick[i] = r; i++;
  } } finally { await fadeTo(1, 12); pop(L); }
  const G = freshState(); G.party = pick.map((c, k) => newChar(c, names[k])); G.inv = { 1: 4, 15: 2 }; G.gold = 100; if (hard) G.flags.hard = 1; G.x = 53; G.y = 45;
  Audio.music('prologue'); const P = push({ full: 1, draw() { g.drawImage(IMG.title, 0, 0); fill('#07081a', .62); } }); await fadeTo(0, 30); let skip = false;
  for (const s of PROLOGUE) { const ls = wrapText(s, 250), T = 205 + s.length; let a = 0; const l = push({ draw() { g.globalAlpha = Math.min(1, a); ls.forEach((t, k) => text(t, VW / 2, 105 + k * 14, WHITE, .5)); g.globalAlpha = 1; if (tick % 60 < 40) text('Esc: skip', 312, 228, DIM, 1); } }); flush(); for (let t = 0; t < T && !skip; t++) { a = t < 40 ? t / 40 : t > T - 30 ? (T - t) / 30 : 1; await frame(); if (hit('b')) skip = true; if (t > 20 && t < T - 30 && (hit('a') || takeTap())) t = T - 30; } pop(l); }
  await fadeTo(1, 20); pop(P); G.map = 'castle'; G.x = 15; G.y = 8; return G;
}
(async () => {
  start(); if (window.__dev) window.__U = { start, layers, press, release, isModal: () => modal }; Object.assign(opt, getOpt() || {}); let pr = 0; const L = push({ full: 1, draw() { fill('#07081a'); g.fillStyle = '#c9a052'; g.fillRect(110, 118, 100 * pr, 3); } }); await loadArt(ART, v => pr = v); applyOpt(); pop(L);
  const l2 = push({ full: 1, draw() { g.drawImage(IMG.title, 0, 0); fill('#07081a', .35); g.drawImage(IMG.logo, 40, 60); if (tick % 60 < 42) text('Press any button', VW / 2, 150, WHITE, .5); text('Arrows / WASD, Z or Enter, X, M: menu', VW / 2, 222, '#c8c4e8', .5); } });
  flush(); for (;;) { await frame(); if (hit('a') || hit('b') || hit('menu') || takeTap()) break; } applyOpt(); Audio.sfx('bell'); await fadeTo(1, 24); pop(l2);
  for (;;) { const G = await title(); await playField(G); }
})();
