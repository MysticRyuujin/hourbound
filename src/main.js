import { loadArt, g, IMG, VW, VH, text, fill, win, cell, GOLD, DIM, WHITE, wrapText } from './gfx.js';
import { start, push, pop, frame, wait, choose, fadeTo, tick, opt, hit, takeTap, flush, layers, say, press, release, modal } from './ui.js';
import { CLASSES } from './data.js';
import { newChar } from './core.js';
import { freshState, loadFrom, decode, getOpt } from './save.js';
import { playField } from './field.js';
import { PROLOGUE } from './story.js';
import { options, applyOpt, codeBox, portrait } from './menu.js';
import { Audio } from './audio.js';

const NAMES = ['Rowan', 'Tamsin', 'Bram', 'Isolde', 'Piers', 'Wilhel', 'Edda', 'Corin', 'Maren', 'Oswin', 'Linnet', 'Hale'];
const HELP = ['Moving: Arrow keys or WASD. Hold Shift to run. You can also click or tap where you want to go. Gamepads work, too.|Z, Enter or Space: talk, open, confirm. X or Esc: cancel. M, C or Tab: the menu.', 'Towns: Walk into a door with a sign to enter a shop. Buy arms and magic early, and sleep at the inn.|The menu always shows your next goal. Courier rats in the towns will repeat it.', 'Battle: Give an order to each traveller, then watch the round. Hold confirm to speed it up.|Foes have weaknesses. Fire for rot and ice, lightning for metal and water, holy light for the dead.|Foes in the back row are covered while others stand before them. Weapons do half damage, but bows and magic reach them.|Healing burns the undead. When you choose who to heal, press left to aim at them.|Knights, Rogues and Monks have a free command of their own. A Monk who focuses before Noon strikes hardest.', 'The Stopped Watch: Once per battle, REWIND takes back the whole last round. Use it when luck turns on you.|The dial: Each Hour that you win back shines over battle in turn, for you AND for your foes. Plan around it.', 'Saving: Choose Save in the menu, in towns and on the open road, or at a clock altar. Keep the letter in ratspeak if your browser cannot store saves.'];
async function title() {
  Audio.music('title'); const L = push({ full: 1, draw() {
    g.drawImage(IMG.title, 0, 0);
    // The great hand twitches, but never moves on.
    const y = 14 + Math.sin(tick / 70) * 1.5; g.drawImage(IMG.logo, 40, Math.round(y)); text('A tale of the stopped sun', VW / 2, y + 52, '#e8e2ff', .5);
    for (let i = 0; i < 22; i++) { const x = (i * 73 + tick * (.05 + i % 3 * .03)) % 330 - 5, yy = 60 + (i * 47) % 130 + Math.sin(tick / 40 + i) * 4; g.globalAlpha = .25 + .25 * Math.sin(tick / 30 + i * 2); g.fillStyle = '#ffe9b0'; g.fillRect(x, yy, 1 + i % 2, 1 + i % 2); } g.globalAlpha = 1;
  } });
  await fadeTo(0, 40);
  try { for (;;) {
    const s = loadFrom('save'), a = loadFrom('auto'), rows = [], acts = []; const add = (t, f, d) => { rows.push({ t, d }); acts.push(f); };
    if (s) add('Continue', () => s, 'Continue from your last save.'); if (a) add('Last footprint', () => a, 'Return to the last place that you entered.'); add('New journey', 'new', 'Begin on the hundredth evening.'); add('Letter', 'code', 'Continue from a letter in ratspeak.'); add('How to play', 'help'); add('Options', 'opt');
    const k = await choose(rows, { x: 18, y: 214 - 13 * rows.length - 11, w: 116, cancel: false }); const f = acts[k];
    if (f == 'help') { for (const h of HELP) await say(h); continue; } if (f == 'opt') { await options(); continue; } if (f == 'code') { const c = await codeBox('A letter in ratspeak', 'Paste or type the letter that the courier rat gave you.'); if (!c) continue; return decode(c); }
    if (f == 'new') { const G = await create(); if (G) return G; await fadeTo(0, 12); continue; } return f();
  } } finally { await fadeTo(1, 20); pop(L); }
}
async function create() {
  let hard = 0; const pick = [0, 1, 3, 4], names = []; const pool = [...NAMES].sort(() => Math.random() - .5); for (let i = 0; i < 4; i++) names[i] = pool[i];
  let i = 0; const sel = [0, 1, 3, 4]; let cur = 0;
  const L = push({ full: 1, draw() { fill('#0b0c22'); win(4, 4, 312, 20); text('Choose four travellers', VW / 2, 10, GOLD, .5); for (let k = 0; k < 4; k++) { const x = 4 + k * 78; win(x, 26, 76, 108); const c = pick[k]; portrait(c)(x + 14, 33); text(names[k], x + 38, 86, k == i ? GOLD : WHITE, .5); text(CLASSES[c].n, x + 38, 98, DIM, .5); if (k == i) cell(IMG.battlers, tick % 40 < 20 ? 0 : 4, c, 24, 32, x + 26, 104); } } });
  await fadeTo(0, 12);
  try { while (i < 5) {
    if (i < 0) return null;
    if (i == 4) { const r = await choose([{ t: 'Begin the journey', d: 'The tale as it was told.' }, { t: 'Begin a hard journey', d: 'Foes last longer and strike harder.' }, 'Choose again', 'New names'], { x: 80, y: 145, w: 160 }); if (r == 0 || r == 1) { hard = r; break; } if (r == 3) { pool.sort(() => Math.random() - .5); for (let k = 0; k < 4; k++) names[k] = pool[k]; continue; } i = r == 2 ? 0 : 3; continue; }
    const now = i; const r = await choose(CLASSES.slice(0, 6).map(c => ({ t: c.n, d: c.d })), { x: 60, y: 140, w: 200, cols: 2, sel: pick[i], onSel: s => { pick[now] = s; } }); if (r < 0) { i--; continue; } pick[i] = r; i++;
  } } finally { await fadeTo(1, 12); pop(L); }
  const G = freshState(); G.party = pick.map((c, k) => newChar(c, names[k])); G.inv = { 1: 4 }; G.gold = 100; if (hard) G.flags.hard = 1; G.x = 53; G.y = 45;
  Audio.music('prologue'); const P = push({ full: 1, draw() { g.drawImage(IMG.title, 0, 0); fill('#07081a', .62); } }); await fadeTo(0, 30); let skip = false;
  for (const s of PROLOGUE) { const ls = wrapText(s, 250); let a = 0; const l = push({ draw() { g.globalAlpha = Math.min(1, a); ls.forEach((t, k) => text(t, VW / 2, 105 + k * 14, WHITE, .5)); g.globalAlpha = 1; if (tick % 60 < 40) text('Esc: skip', 312, 228, DIM, 1); } }); flush(); for (let t = 0; t < 250 && !skip; t++) { a = t < 40 ? t / 40 : t > 220 ? (250 - t) / 30 : 1; await frame(); if (hit('b')) skip = true; if (t > 20 && t < 220 && (hit('a') || takeTap())) t = 220; } pop(l); }
  await fadeTo(1, 20); pop(P); G.map = 'castle'; G.x = 15; G.y = 8; return G;
}
(async () => {
  start(); if (window.__dev) window.__U = { start, layers, press, release, isModal: () => modal }; Object.assign(opt, getOpt() || {}); let pr = 0; const L = push({ full: 1, draw() { fill('#07081a'); g.fillStyle = '#c9a052'; g.fillRect(110, 118, 100 * pr, 3); } }); await loadArt(v => pr = v); applyOpt(); pop(L);
  const l2 = push({ full: 1, draw() { g.drawImage(IMG.title, 0, 0); fill('#07081a', .35); g.drawImage(IMG.logo, 40, 60); if (tick % 60 < 42) text('Press any button', VW / 2, 150, WHITE, .5); text('Arrows / WASD, Z or Enter, X, M: menu', VW / 2, 222, '#c8c4e8', .5); } });
  flush(); for (;;) { await frame(); if (hit('a') || hit('b') || hit('menu') || takeTap()) break; } applyOpt(); Audio.sfx('bell'); await fadeTo(1, 24); pop(l2);
  for (;;) { const G = await title(); await playField(G); }
})();
