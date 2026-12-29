// Menus: party, items, magic, equipment, status, map, journal, options, shops.
import { g, IMG, VW, VH, win, text, tw, gauge, cell, wrapText, cursor, fill, mk, monImg, GOLD, DIM, RED, GREEN, BLUE, WHITE } from './gfx.js';
import { push, pop, frame, wait, choose, say, yesNo, toast, hit, nextKey, takeTap, tick, opt, flush, fadeTo, setModal, pressed } from './ui.js';
import { CLASSES, SPELLS, ITEMS, SLOTS, SHOPS, MON, spellPrice, spellIcon, expFor, MAXLV } from './data.js';
import { maxHp, maxMp, derive, canEquip, canLearn, stat, base, applyEffect, alive, newBattle } from './core.js';
import { drawIcon, HCOL, els, known } from './battle.js';
import { Audio } from './audio.js';
import { objective, cond, DIARY, FOENOTES, LASTPAGE } from './story.js';
import { encode, decode, saveTo, setOpt } from './save.js';
import { SITES, W, T, idx } from './world.js';
import { LAMP, DUNGEONS } from './maps.js';

export const portrait = i => (x, y) => { g.fillStyle = '#c9a052'; g.fillRect(x - 1, y - 1, 50, 50); g.fillStyle = '#2a2d5e'; g.fillRect(x, y, 48, 48); g.drawImage(IMG.portraits, i * 48, 0, 48, 48, x, y, 48, 48); };
const bg = () => { fill('#0b0c22'); g.globalAlpha = .12; g.strokeStyle = GOLD; const t = tick / 600; for (const [x, y, r] of [[300, 30, 90], [20, 220, 70]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t; g.beginPath(); g.moveTo(x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8)); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } } g.globalAlpha = 1; };
const timeStr = G => { const m = Math.floor(G.time / 3600); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
function partyPanel(G, x, y, w, sel = -1, info) {
  win(x, y, w, 212);
  G.party.forEach((c, i) => {
    const Y = y + 6 + i * 51, X = x + 8; if (i == sel) { g.fillStyle = 'rgba(255,214,116,.16)'; g.fillRect(x + 4, Y - 1, w - 8, 50); }
    g.save(); g.beginPath(); g.rect(X, Y, 48, 48); g.clip(); if (!alive(c)) g.globalAlpha = .45; portrait(base(c))(X, Y); g.restore();
    const m = maxHp(c), mm = maxMp(c); text(c.name, X + 55, Y + 1, i == sel ? GOLD : WHITE); text('Lv ' + c.lv, x + w - 10, Y + 1, GOLD, 1); text(CLASSES[c.cls].n, X + 55, Y + 12, DIM);
    text('HP', X + 55, Y + 25, DIM); text(c.hp + '/' + m, x + w - 10, Y + 25, c.hp < m * .3 ? '#ffc26e' : WHITE, 1); gauge(X + 74, Y + 34, w - 92, c.hp, m, '#6fdc7a');
    if (mm) { text('MP', X + 55, Y + 37, DIM); text(c.mp + '/' + mm, x + w - 10, Y + 37, WHITE, 1); gauge(X + 74, Y + 46, w - 92, c.mp, mm, '#5c9cff'); }
    const st = !alive(c) ? 'fallen' : c.st.poison ? 'poison' : ''; if (st) text(st, x + w - 10, Y + 12, RED, 1);
    if (info) { const s = info(c); if (s) text(s[0], x + w - 10, Y + 12, s[1], 1); }
  });
}
export async function pickMember(G, { x = 116, title, all = false, info, ok = () => true, sel = 0, keep } = {}) {
  const l = push({ draw() { partyPanel(G, x, 4, VW - x - 4, all ? (tick % 20 < 10 ? 0 : -1) : sel, info); if (all) for (let i = 0; i < 4; i++) cursor(x - 4, 26 + i * 51); else cursor(x - 4, 26 + sel * 51); if (title) { win(4, 217, 312, 20); text(title, 12, 223); } } });
  flush(); try { for (;;) { await frame(); const k = nextKey(); if (k == 'up') { sel = (sel + 3) % 4; Audio.sfx('cursor'); } if (k == 'down') { sel = (sel + 1) % 4; Audio.sfx('cursor'); } const t = takeTap(); let go = k == 'a'; if (t) { if (t[0] < x) { Audio.sfx('cancel'); return -1; } sel = Math.max(0, Math.min(3, Math.floor((t[1] - 10) / 51))); go = true; } if (go) { if (ok(G.party[sel])) { Audio.sfx('confirm'); return sel; } Audio.sfx('error'); } if (k == 'b' || k == 'menu') { Audio.sfx('cancel'); return -1; } } } finally { pop(l); }
}
const effectText = ev => ev.filter(e => ['heal', 'mp', 'cure', 'rev'].includes(e.e)).map(e => e.e == 'heal' ? `${e.t.name} +${e.v} HP` : e.e == 'mp' ? `${e.t.name} +${e.v} MP` : e.e == 'cure' ? `${e.t.name} is well.` : `${e.t.name} wakes!`).join('\n');
async function useOnParty(G, u, s, again) {
  let sel = 0;
  for (;;) { const i = await pickMember(G, { title: s.n || 'Use on whom?', all: s.t == 'A', sel }); if (i < 0) return; sel = i; const ts = s.t == 'A' ? G.party.filter(alive) : [G.party[i]]; const c = ts[0], rev = s.k == 'revive';
    if (!rev && !alive(c) || rev && alive(c) || s.k == 'heal' && ts.every(t => t.hp >= maxHp(t)) || s.k == 'mp' && c.mp >= maxMp(c) || s.k == 'full' && c.hp >= maxHp(c) && c.mp >= maxMp(c) || s.k == 'cure' && ts.every(t => !Object.keys(t.st).length)) { Audio.sfx('error'); continue; }
    const ev = []; ts.forEach(t => t.d = derive(t)); if (u) u.d = derive(u); applyEffect(null, ev, u || ts[0], s, ts, 0); G.party.forEach(t => delete t.d); again.pay(); Audio.sfx(s.a || 'heal'); const m = effectText(ev); if (m) await toast(m); if (!again.can()) return; }
}
export async function itemMenu(G, F) {
  let sel = 0;
  for (;;) {
    const ids = Object.keys(G.inv).map(Number).sort((a, b) => a - b); if (!ids.length) { await toast('The bag is empty.'); return; }
    const k = await choose(ids.map(i => ({ t: ITEMS[i].n, r: ITEMS[i].key ? '' : G.inv[i], d: itemDesc(i), c: ITEMS[i].key ? GOLD : undefined, icon: (x, y) => drawIcon(ITEMS[i].i, x, y) })), { x: 4, y: 6, w: 312, cols: 2, max: 14, rowH: 14, title: 'Items', sel }); if (k < 0) return; sel = k;
    const id = ids[k], it = ITEMS[id], u = it.u, pay = () => { if (!--G.inv[id]) delete G.inv[id]; }; if (id == 59) { await say(LASTPAGE); continue; } if (!u || u.k == 'dmg' || u.k == 'scan' || u.k == 'smoke') { Audio.sfx('error'); if (it.s != null) await toast('Use Equip.'); continue; }
    if (u.k == 'exit') { if (!F.canExit()) { await toast("You can't leave from here."); continue; } pay(); return 'exit'; }
    if (u.k == 'repel') { pay(); G.repel = 260; await toast('Fewer foes for a while.'); continue; }
    if (u.k == 'tent') { if (!F.canCamp()) { await toast("You can't camp here."); continue; } pay(); return 'tent'; }
    await useOnParty(G, null, { ...u, n: it.n }, { pay, can: () => G.inv[id] });
  }
}
// Every effect of a piece of equipment is in its text. The flavour text is added only when the line still fits the window.
export const itemDesc = i => {
  const o = ITEMS[i]; if (o.s == null) return o.d; const e = { f: 'fire', i: 'ice', b: 'bolt', h: 'holy', d: 'dark', e: 'earth' }, ail = k => k == 'mute' ? 'silence' : k, p = [];
  if (o.a) p.push('Atk ' + o.a); if (o.f) p.push('Def ' + o.f); if (o.g) p.push('Mag +' + o.g); if (o.r) p.push('MDef +' + o.r); if (o.g2) p.push('Agi +' + o.g2); if (o.c) p.push('Crit +' + o.c); if (o.el) p.push(e[o.el]); if (o.st) p.push('may ' + o.st); if (o.i == 7) p.push('full damage to back row');
  if (o.rs) p.push(o.rs.length > 3 ? 'resists all but ' + Object.keys(e).filter(k => !o.rs.includes(k)).map(k => e[k]).join(', ') : 'resists ' + [...o.rs].map(k => e[k]).join(', '));
  if (o.rg) p.push(`Regen ${o.rg}%`); if (o.im) p.push('blocks ' + (o.im.length > 3 ? 'ailments' : o.im.map(ail).join(', ')));
  const s = p.join('  '); return o.d && tw(s + '  ' + o.d) <= 296 ? s + '  ' + o.d : s;
};
async function magicMenu(G, F) {
  const i = await pickMember(G, { title: 'Whose magic?', ok: c => c.sp.length }); if (i < 0) return; const c = G.party[i]; let sel = 0;
  for (;;) { const sp = [...c.sp].sort((a, b) => a - b); const k = await choose(sp.map(s => { const o = SPELLS[s], f = ['heal', 'cure', 'revive', 'exit'].includes(o.k); return { t: o.n, r: o.mp, rc: BLUE, off: !f || c.mp < o.mp || !alive(c), d: o.d, icon: (x, y) => drawIcon(spellIcon(s), x, y) }; }), { x: 4, y: 30, w: 312, cols: 2, max: 12, title: 'Magic', sel, extra: () => { bg(); win(4, 4, 312, 20); text(`${c.name}   ${CLASSES[c.cls].n}`, 12, 10); text(`MP ${c.mp}/${maxMp(c)}`, 306, 10, BLUE, 1); } }); if (k < 0) return; sel = k; const s = SPELLS[sp[k]];
    if (s.k == 'exit') { if (!F.canExit()) { await toast("You can't leave from here."); continue; } c.mp -= s.mp; return 'exit'; }
    await useOnParty(G, c, s, { pay: () => c.mp -= s.mp, can: () => c.mp >= s.mp }); }
}
const score = (i) => { const o = ITEMS[i]; return o ? (o.a || 0) * 2 + (o.f || 0) * 2 + (o.g || 0) * 1.5 + (o.r || 0) * .6 + (o.g2 || 0) * .5 + (o.c || 0) * .4 : 0; };
const swap = (G, c, s, id) => { const old = c.eq[s]; if (id) { if (!--G.inv[id]) delete G.inv[id]; } c.eq[s] = id; if (old) G.inv[old] = (G.inv[old] || 0) + 1; c.hp = Math.min(c.hp, maxHp(c)); };
function best(G, c) { for (let s = 0; s < 5; s++) { let b = c.eq[s]; const mage = [3, 4].includes(base(c)) && s == 0, v = i => score(i) + (mage ? (ITEMS[i]?.g || 0) * 3 : 0); for (const k of Object.keys(G.inv).map(Number)) if (ITEMS[k].s == s && canEquip(c, k) && v(k) > v(b)) b = k; if (b != c.eq[s]) { if (base(c) == 2 && s == 0 && derive({ ...c, eq: [b, ...c.eq.slice(1)] }).atk < derive(c).atk) continue; swap(G, c, s, b); } } }
const STATL = [['atk', 'Attack'], ['def', 'Defence'], ['mag', 'Magic'], ['mdef', 'Mag. Def'], ['agi', 'Agility'], ['crit', 'Critical']];
function statBlock(c, x, y, alt) { const d = derive(c), e = alt && derive(alt); STATL.forEach(([k, n], i) => { text(n, x, y + i * 13, DIM); text(d[k], x + 78, y + i * 13, WHITE, 1); if (e) { text('>', x + 84, y + i * 13, DIM); text(e[k], x + 112, y + i * 13, e[k] > d[k] ? GREEN : e[k] < d[k] ? RED : WHITE, 1); } }); }
async function equipMenu(G) {
  let who = 0;
  for (;;) {
    const i = await pickMember(G, { title: 'Equip whom?', sel: who }); if (i < 0) return; who = i; const c = G.party[i]; let sel = 0;
    for (;;) {
      let alt = null; const head = () => { bg(); win(4, 4, 312, 60); portrait(base(c))(12, 10); text(c.name, 68, 12); text(CLASSES[c.cls].n + '  Lv ' + c.lv, 68, 24, DIM); win(184, 66, 132, 92); statBlock(c, 192, 74, alt); };
      const rows = SLOTS.map((s, k) => ({ t: c.eq[k] ? ITEMS[c.eq[k]].n : '-', d: c.eq[k] ? itemDesc(c.eq[k]) : 'Nothing in the ' + s.toLowerCase() + ' slot.', icon: c.eq[k] ? (x, y) => drawIcon(ITEMS[c.eq[k]].i, x, y) : () => { } })); rows.push({ t: 'Best equipment', c: GOLD, d: 'Let the party choose.' }, { t: 'Take all off', c: DIM });
      const k = await choose(rows, { x: 4, y: 66, w: 178, sel, extra: head }); if (k < 0) break; sel = k;
      if (k == 5) { best(G, c); Audio.sfx('buy'); continue; } if (k == 6) { for (let s = 0; s < 5; s++) if (c.eq[s]) swap(G, c, s, 0); continue; }
      const ids = Object.keys(G.inv).map(Number).filter(q => ITEMS[q].s == k && canEquip(c, q)).sort((a, b) => score(b) - score(a)); const opts = [...ids, 0];
      const with_ = q => ({ ...c, eq: c.eq.map((e, s) => s == k ? q : e) });
      const r = await choose(opts.map(q => q ? { t: ITEMS[q].n, r: 'x' + G.inv[q], d: itemDesc(q), icon: (x, y) => drawIcon(ITEMS[q].i, x, y) } : { t: 'Nothing', c: DIM, icon: () => { } }), { x: 4, y: 66, w: 178, max: 10, title: SLOTS[k], extra: s => { alt = with_(opts[s]); head(); } }); if (r >= 0 && opts[r] != c.eq[k]) { swap(G, c, k, opts[r]); Audio.sfx('buy'); }
    }
  }
}
async function statusMenu(G) {
  let i = await pickMember(G, { title: 'Whose status?' }); if (i < 0) return;
  const l = push({ draw() { const c = G.party[i]; bg(); win(4, 4, 312, 64); portrait(base(c))(12, 12); text(c.name, 70, 14); text(CLASSES[c.cls].n, 70, 27, GOLD); text('Lv ' + c.lv, 306, 14, GOLD, 1); text(`HP ${c.hp}/${maxHp(c)}`, 70, 44); text(`MP ${c.mp}/${maxMp(c)}`, 170, 44, BLUE); const nx = c.lv < MAXLV ? expFor(c.lv + 1) - c.xp : 0; text(nx ? `Next ${nx}` : 'Max', 306, 27, DIM, 1); win(4, 70, 150, 92, 'Power'); statBlock(c, 14, 80); win(156, 70, 160, 92, 'Equipment'); c.eq.forEach((e, k) => { if (e) { drawIcon(ITEMS[e].i, 164, 80 + k * 15); text(ITEMS[e].n, 176, 80 + k * 15); } else text('-', 176, 80 + k * 15, DIM); }); win(4, 164, 312, 50, 'Body'); [['str', 'Strength'], ['agi', 'Agility'], ['mag', 'Magic'], ['vit', 'Vitality']].forEach(([k, n], q) => { text(n, 14 + (q % 2) * 150, 176 + (q >> 1) * 15, DIM); text(stat(c, k), 130 + (q % 2) * 150, 176 + (q >> 1) * 15, WHITE, 1); }); CLASSES[base(c)].d.split('\n').forEach((s, k) => text(s, VW / 2, 217 + k * 11, DIM, .5)); } });
  flush(); for (;;) { await frame(); if (hit('left') || hit('up')) { i = (i + 3) % 4; Audio.sfx('cursor'); } const t = takeTap(); if (hit('right') || hit('down')) { i = (i + 1) % 4; Audio.sfx('cursor'); } if (hit('a') || hit('b') || hit('menu') || t) break; } pop(l); Audio.sfx('cancel');
}
export async function mapView(G, world) {
  const c = mk(W, W), x = c.getContext('2d'), P = ['#4c9a50', '#4c9a50', '#2f6e3c', '#8a8798', '#6d9a50', '#d8b070', '#5c7a50', '#dfe8f0', '#9cc0c0', '#24427a', '#24427a', '#4a90c0', '#4a90c0', '#b08a5c', '#b08a5c', '#b08a5c', '#6a5860', '#584a58', '#b8c4d8', '#7a3a40', '#8a8798'];
  for (let i = 0; i < W * W; i++) { x.fillStyle = P[world[i]] || '#24427a'; x.fillRect(i % W, i / W | 0, 1, 1); }
  const known = Object.entries(SITES).filter(([k]) => !['cloudrest', 'trial', 'tower', 'ruin'].includes(k) || G.flags.airship || k == 'ruin' && G.flags.skystone).map(e => e[1]), s = 220 / W;
  const p = G.map == 'world' ? G : SITES[G.map == 'void' ? 'observatory' : G.map], far = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y), near = known.reduce((a, v) => far(v, p) < far(a, p) ? v : a); let sel = near;
  const l = push({ draw() { bg(); win(46, 2, 228, 228); g.drawImage(c, 50, 6, 220, 220); for (const v of known) { g.fillStyle = '#07081a'; g.fillRect(50 + v.x * s - 1, 6 + v.y * s - 1, 5, 5); g.fillStyle = GOLD; g.fillRect(50 + v.x * s, 6 + v.y * s, 3, 3); } const m = (p, q) => { if (p) { g.fillStyle = q; g.fillRect(49 + p.x * s, 5 + p.y * s, 4, 4); } }; m(G.ship, '#9fd8ff'); m(G.air, '#ffb0d0'); if (tick % 30 < 20) m(p, '#ff4040'); if (tick % 30 < 22) { const X = Math.round(50 + sel.x * s) - 3, Y = Math.round(6 + sel.y * s) - 3; g.fillStyle = WHITE; for (const [a, b, w, h] of [[0, 0, 9, 1], [0, 8, 9, 1], [0, 0, 1, 9], [8, 0, 1, 9]]) g.fillRect(X + a, Y + b, w, h); } text((sel == near ? 'Near: ' : '') + sel.n, VW / 2, 231, WHITE, .5); } });
  // The arrows move a cursor from site to site, and a tap on a site selects it.
  flush(); for (;;) { await frame(); for (const [k, a, b] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) if (hit(k)) { const o = known.filter(v => (v.x - sel.x) * a + (v.y - sel.y) * b > 0).map(v => [Math.abs(v.x - sel.x) * (a ? 1 : 2) + Math.abs(v.y - sel.y) * (b ? 1 : 2), v]).sort((x, y) => x[0] - y[0])[0]; if (o) { sel = o[1]; Audio.sfx('cursor'); } } const t = takeTap(), gap = v => Math.hypot(51 + v.x * s - t[0], 7 + v.y * s - t[1]), o = t && known.reduce((a, v) => gap(v) < gap(a) ? v : a); if (o && gap(o) < 9) sel = o; else if (t || hit('a') || hit('b') || hit('menu')) break; } pop(l);
}
// The map of a dungeon floor shows only the ground that the party has seen. It returns true when the player asks for the world map.
export async function floorView(G, m) {
  const s = Math.floor(212 / m.w), ox = 118 - m.w * s / 2 | 0, oy = 116 - m.h * s / 2 | 0, seen = G.seen[G.map + ':' + G.floor] || [], on = (x, y) => seen[(y >> 2) * 10 + (x >> 2)], c = mk(m.w * s, m.h * s), X = c.getContext('2d'), open = i => m.base[i] < 3 || m.base[i] > 5, n = DUNGEONS[G.map].floors.length;
  for (let i = 0; i < m.w * m.h; i++) { if (!on(i % m.w, i / m.w | 0) || !open(i) && ![1, -1, m.w, -m.w, m.w + 1, m.w - 1, 1 - m.w, -1 - m.w].some(o => open(i + o))) continue; X.fillStyle = !open(i) ? '#2e3160' : m.base[i] == 6 ? !m.solid[i] && { volcano: '#d8643a', marsh: '#5c8a4a', ice: '#a8dcf0' }[m.hazard] || '#24427a' : m.solid[i] ? '#4a4f7a' : '#8a90c4'; X.fillRect(i % m.w * s, (i / m.w | 0) * s, s, s); }
  const mark = (x, y, col, r = 0) => { if (!on(x, y)) return; X.fillStyle = '#07081a'; X.fillRect(x * s - r - 1, y * s - r - 1, s + 2 * r + 2, s + 2 * r + 2); X.fillStyle = col; X.fillRect(x * s - r, y * s - r, s + 2 * r, s + 2 * r); };
  const plus = (c, x, y, n, col) => { c.fillStyle = col; c.fillRect(x + (n >> 1) - 1, y, 2, n); c.fillRect(x, y + (n >> 1) - 1, n, 2); };
  m.chests.forEach((c, i) => mark(c.x, c.y, G.chests.has(`${G.map}:${G.floor}:${i}`) ? '#5a5f8a' : GOLD)); for (const [x, y, k] of m.lamps || []) if (on(x, y)) plus(X, x * s, y * s, s, LAMP[k]); if (m.altar) mark(...m.altar, BLUE);
  for (const k in m.gates) mark(...k.split(',').map(Number), HCOL[3 - m.gates[k]]); for (const [x, y] of m.levers || []) mark(x, y, '#c9a0ff'); mark(m.start[0], m.start[1], WHITE, 1); mark(m.end[0], m.end[1], GREEN, 1);
  const key = [['You', '#ff4040'], ['Way on', GREEN], ['Way back', WHITE], ['Chest', GOLD], m.altar && ['Altar', BLUE], m.lamps && ['Lamp'], m.gates && ['Lever', '#c9a0ff'], m.gates && ['Door', HCOL[3]]].filter(Boolean);
  const l = push({ draw() { bg(); win(4, 2, 228, 228); g.drawImage(c, ox, oy); if (tick % 30 < 20) { g.fillStyle = '#07081a'; g.fillRect(ox + G.x * s - 2, oy + G.y * s - 2, s + 4, s + 4); g.fillStyle = '#ff4040'; g.fillRect(ox + G.x * s - 1, oy + G.y * s - 1, s + 2, s + 2); } win(234, 2, 82, 228); key.forEach(([t, col], i) => { if (col) { g.fillStyle = col; g.fillRect(242, 13 + i * 14, 6, 6); } else plus(g, 242, 13 + i * 14, 6, LAMP[1]); text(t, 254, 12 + i * 14); }); text('Confirm:', 242, 200, DIM); text('world map', 242, 211, DIM); text(m.name + (n > 1 ? `, floor ${G.floor + 1} of ${n}` : ''), VW / 2, 231, WHITE, .5); } });
  flush(); let world = false; for (;;) { await frame(); if (hit('a')) { world = true; break; } if (takeTap() || hit('b') || hit('menu')) break; } pop(l); return world;
}
export function codeBox(title, help, value) {
  return new Promise(res => {
    const d = document.getElementById('box'); d.hidden = false; d.querySelector('b').textContent = title; d.querySelector('p').textContent = help; const t = d.querySelector('textarea'), [a, c] = d.querySelectorAll('button'), er = d.querySelector('i'); t.value = value || ''; t.readOnly = value != null; er.textContent = ''; a.textContent = value != null ? 'Copy' : 'Read it'; c.textContent = value != null ? 'Done' : 'Cancel'; setTimeout(() => { t.focus(); if (value != null) t.select(); }, 30);
    const end = v => { d.hidden = true; setModal(false); a.onclick = c.onclick = d.onkeydown = null; t.blur(); flush(); res(v); };
    setModal(() => end(null));
    a.onclick = async () => { if (value != null) { t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } if (!ok) try { await navigator.clipboard.writeText(value); ok = true; } catch { } er.textContent = ok ? 'Copied.' : 'Select the text and copy it by hand.'; } else { try { decode(t.value); end(t.value); } catch { er.textContent = 'The rat shakes its head. Check the letters.'; } } };
    c.onclick = () => end(null); d.onkeydown = e => { e.stopPropagation(); if (e.key == 'Escape') end(null); };
  });
}
export async function journal(G, F) {
  const ok = saveTo('save', G); Audio.sfx('save');
  await say(ok ? 'Saved.' : 'This browser blocks saves. Copy the letter instead.', {});
  if (!ok) await letter(G);
}
const letter = G => codeBox('A letter in ratspeak', 'Copy this. Choose "Letter" at the title to load it.', encode(G));
export async function options() {
  let sel = 0; for (;;) { const bar = v => '|'.repeat(v) + (v ? '' : 'off'); const k = await choose([{ t: 'Music', r: bar(opt.music) }, { t: 'Sound', r: bar(opt.sfx) }, { t: 'Battle speed', r: ['Slow', 'Normal', 'Fast'][opt.speed - 1] }, { t: 'Text speed', r: ['Slow', 'Normal', 'Instant'][opt.text] }, { t: 'Flashes', r: opt.calm ? 'Reduced' : 'Normal', d: 'Reduced: no flashes and no screen shake.' }], { x: 60, y: 70, w: 200, title: 'Options', sel, desc: 'Confirm changes the marked line.' }); if (k < 0) break; sel = k; if (k == 0) opt.music = (opt.music + 1) % 11; if (k == 1) opt.sfx = (opt.sfx + 1) % 11; if (k == 2) opt.speed = opt.speed % 3 + 1; if (k == 3) opt.text = (opt.text + 1) % 3; if (k == 4) opt.calm ^= 1; applyOpt(); }
  setOpt(opt);
}
export const applyOpt = () => Audio.setVolume(opt.music / 10, opt.sfx / 10);
async function diary(G, F) {
  const L = push({ full: 1, draw: bg });
  try { for (let k = 0; (k = await choose(['Story', 'Bestiary', { t: 'Letter', off: !F.canSave(), d: 'This journey as a letter. Paste it at the title.' }], { x: 105, y: 90, w: 110, title: 'Journal', sel: k })) >= 0;) await (k > 1 ? letter(G) : k ? bestiary(G) : storyLog(G, F)); } finally { pop(L); }
}
async function storyLog(G, F) {
  // The first entry of a flag wins, so that each step appears once.
  const list = DIARY.filter(([c], i) => cond(G, c) && !DIARY.slice(0, i).some(([p]) => p.split('&')[0] == c && cond(G, p))); if (!list.length) return toast('Nothing yet.');
  const L = push({ full: 1, draw: bg }); let sel = list.length - 1;
  try { while ((sel = await choose(list.map(([c, t, pic]) => ({ t, d: pic || c == 'journal' ? 'Confirm to look again.' : '' })), { x: 4, y: 6, w: 312, max: 15, title: 'Story', sel })) >= 0) {
    const [c, , pic] = list[sel]; if (c == 'journal') await say(LASTPAGE); if (pic) { await F.scene(pic); await pressed(12); await F.scene(); }
  } } finally { pop(L); }
}
async function bestiary(G) {
  const ids = Object.keys(MON), rows = ids.map((id, i) => { const e = G.dex[id]; return { t: String(i + 1).padStart(2, '0') + ' ' + (e ? MON[id].n : '???'), off: !e, d: e && FOENOTES[id] || '' }; }), hp = id => newBattle([], [id], { hard: G.flags.hard }).foes[0].mhp;
  const L = push({ full: 1, draw: bg }); let sel = Math.max(0, ids.findIndex(id => G.dex[id]));
  const extra = i => {
    win(158, 6, 158, 208); const id = ids[i], e = G.dex[id], o = MON[id]; if (!e) return text('???', 237, 80, DIM, .5);
    const im = monImg(id); g.drawImage(im, Math.round(237 - im.width / 2), 148 - im.height); text(o.n, 237, 154, GOLD, .5); text('Beaten', 168, 168, DIM); text(e[0], 308, 168, WHITE, 1);
    const no = e[1] ? '-' : '?', w = e[1] ? o.w : known(e, o.w), r = e[1] ? o.r : known(e, o.r); if (e[1]) { text('HP', 168, 180, DIM); text(hp(id), 308, 180, WHITE, 1); } else text('Not scanned', 168, 180, DIM); text('Weak', 168, 191, DIM); text(els(w || '') || no, 308, 191, WHITE, 1); text('Resists', 168, 202, DIM); text(els(r || '') || no, 308, 202, WHITE, 1);
  };
  try { while ((sel = await choose(rows, { x: 4, y: 6, w: 152, max: 15, title: `Bestiary ${Object.keys(G.dex).length}/${ids.length}`, sel, extra })) >= 0); } finally { pop(L); }
}
export async function mainMenu(G, F) {
  Audio.sfx('confirm'); let sel = 0; const l = push({ full: 1, draw() { bg(); partyPanel(G, 116, 4, 200); win(4, 136, 110, 46); text('Gold', 12, 144, DIM); text(G.gold, 106, 144, GOLD, 1); text('Time', 12, 156, DIM); text(timeStr(G), 106, 156, WHITE, 1); G.hours.forEach((h, i) => { g.fillStyle = HCOL[h]; g.fillRect(14 + i * 14, 169, 9, 5); }); win(4, 184, 110, 32); text(F.place().replace(/^(Castle|The) |Citadel of /, ''), 59, 196, WHITE, .5); win(4, 217, 312, 20); const o = objective(G), w = tw(o); g.save(); g.beginPath(); g.rect(10, 218, 300, 18); g.clip(); text(o, w > 296 ? 12 - Math.max(0, Math.min(w - 292, (tick % (w + 120)) - 60)) : 12, 223, GOLD); g.restore(); } });
  let out = null;
  try {
    while (!out) {
      const rows = ['Items', 'Magic', 'Equip', 'Status', 'Order', 'Map', 'Journal', { t: 'Save', off: !F.canSave() }, 'Options'];
      const k = await choose(rows, { x: 4, y: 4, w: 110, rowH: 13, sel }); if (k < 0) break; sel = k;
      if (k == 0) out = await itemMenu(G, F); if (k == 1) out = await magicMenu(G, F); if (k == 2) await equipMenu(G); if (k == 3) await statusMenu(G);
      if (k == 4) { const a = await pickMember(G, { title: 'Move whom?' }); if (a >= 0) { const b = await pickMember(G, { title: 'Swap ' + G.party[a].name + ' with?', sel: a }); if (b >= 0) [G.party[a], G.party[b]] = [G.party[b], G.party[a]]; } }
      if (k == 5) { const m = F.floor(); if (!m || await floorView(G, m)) await mapView(G, F.world); } if (k == 6) await diary(G, F); if (k == 7) await journal(G, F); if (k == 8) await options();
    }
  } finally { pop(l); } return out;
}
// ---- Shops ----
const KEEP = { weapon: ['Smith', 'Looking for a sword?'], armour: ['Armourer', 'Mind the shields.'], item: ['Trader', 'What do you need?'], white: ['White Mage', 'Healing, mostly.'], black: ['Black Mage', 'Don\'t read them aloud.'], inn: ['Innkeeper', 'You look tired.'], church: ['Bell Keeper', 'Who is it this time?'] };
export async function shop(G, F, kind, town) {
  const S = SHOPS[town] || {}, [who, hello] = KEEP[kind]; Audio.sfx('door'); await wait(6);
  if (kind == 'inn') { const p = S.inn; const l = push({ draw() { win(230, 4, 86, 20); text(G.gold + ' g', 308, 10, GOLD, 1); } }); if (await yesNo(`Innkeeper: ${hello} A bed for four is ${p} gold. Staying?`)) { if (G.gold < p) await say('Innkeeper: That\'s not enough, sorry.'); else { G.gold -= p; pop(l); await F.rest(); await say(G.flags.dawn ? 'Innkeeper: Good morning! I missed saying that.' : 'Innkeeper: Sleep well? It\'s still evening.'); if (!G.party.every(alive)) await say('Innkeeper: A bed won\'t wake the fallen. That takes a church bell.'); if (F.canSave()) { F.autosave(true); } } } pop(l); return; }
  if (kind == 'church') { const dead = G.party.filter(c => !alive(c)), cost = c => c.lv * 12; if (!dead.length) return say('Bell Keeper: You\'re all alive. Come back when you\'re not.'); const k = await choose(dead.map(c => ({ t: c.name, r: cost(c) + ' g', off: G.gold < cost(c) })), { x: 60, y: 60, w: 160, title: 'Revive' }); if (k >= 0) { G.gold -= cost(dead[k]); dead[k].hp = Math.floor(maxHp(dead[k]) / 2); Audio.sfx('bell'); await wait(30); Audio.sfx('revive'); await say(`The bell rings. ${dead[k].name} sits up.`); } return; }
  Audio.music('shop', 1); const spell = kind == 'white' || kind == 'black', list = [...S[kind] || [], ...(S.late || []).filter(([f, k]) => k == kind && G.flags[f]).flatMap(l => l[2])];
  let pick = 0; const l = push({ full: 1, draw() { bg(); if (pick) return; win(4, 4, 224, 20); text(who + ': ' + hello, 12, 10); win(230, 4, 86, 20); text(G.gold + ' g', 308, 10, GOLD, 1); } });
  const compat = id => i => { const Y = 28; win(200, Y, 116, 184); G.party.forEach((c, q) => { const y = Y + 8 + q * 43, can = spell ? canLearn(c, id) : ITEMS[id].s != null && canEquip(c, id), has = spell && c.sp.includes(id); g.globalAlpha = can || !spell && ITEMS[id].s == null ? 1 : .3; cell(IMG.battlers, can && !has && tick % 40 < 20 ? 4 : 0, c.cls, 24, 32, 206, y); g.globalAlpha = 1; text(c.name, 234, y + 2, can ? WHITE : DIM); if (spell) text(has ? 'knows it' : can ? 'can learn' : '-', 234, y + 14, has ? DIM : can ? GREEN : DIM); else if (can) { const s = ITEMS[id].s, a = derive(c), b = derive({ ...c, eq: c.eq.map((e, k) => k == s ? id : e) }); if (c.eq[s] == id) text('worn', 234, y + 14, DIM); else { const ks = [['atk', 'Atk'], ['def', 'Def'], ['mag', 'Mag'], ['mdef', 'MDf'], ['agi', 'Agi']].filter(([k]) => a[k] != b[k]).slice(0, 2); ks.forEach(([k, n], r) => { const d = b[k] - a[k]; text(`${n} ${d > 0 ? '+' : ''}${d}`, 234, y + 14 + r * 11, d > 0 ? GREEN : RED); }); } } }); };
  let mode = 0;
  try {
    for (;;) {
      const m = spell ? 0 : await choose(['Buy', 'Sell', 'Leave'], { x: 4, y: 28, w: 80, sel: mode }); if (m < 0 || m == 2) break; mode = m; let sel = 0;
      if (m == 0) for (;;) {
        const price = i => spell ? spellPrice(i) : ITEMS[i].p; let cur = 0;
        const k = await choose(list.map(i => spell ? { t: SPELLS[i].n, r: price(i), off: G.gold < price(i), d: `Tier ${SPELLS[i].lv}, ${SPELLS[i].mp} MP. ${SPELLS[i].d}`, icon: (x, y) => drawIcon(spellIcon(i), x, y) } : { t: ITEMS[i].n, r: price(i), off: G.gold < price(i), d: itemDesc(i) + (ITEMS[i].s == null ? `  (have ${G.inv[i] || 0})` : ''), icon: (x, y) => drawIcon(ITEMS[i].i, x, y) }), { x: 4, y: 28, w: 194, max: 13, sel, extra: s => compat(list[s])() }); if (k < 0) break; sel = k; const id = list[k];
        if (spell) { pick = 1; const ok = c => canLearn(c, id) && !c.sp.includes(id), q = await pickMember(G, { x: 130, title: 'Who learns ' + SPELLS[id].n + '?', ok, sel: Math.max(0, G.party.findIndex(ok)), info: c => c.sp.includes(id) ? ['knows it', DIM] : canLearn(c, id) ? ['can learn', GREEN] : ['cannot', RED] }); pick = 0; if (q >= 0) { G.gold -= price(id); G.party[q].sp.push(id); Audio.sfx('buy'); await toast(`${G.party[q].name} learned ${SPELLS[id].n}!`); } continue; }
        let n = 1; if (ITEMS[id].s == null) { const mx = Math.min(99 - (G.inv[id] || 0), Math.floor(G.gold / price(id))); if (mx < 1) { Audio.sfx('error'); continue; } const c = [1, 5, 10].filter(q => q <= mx); if (c.length > 1) { const r = await choose(c.map(q => ({ t: 'Buy ' + q, r: q * price(id) })), { x: 60, y: 80, w: 120 }); if (r < 0) continue; n = c[r]; } }
        if ((G.inv[id] || 0) + n > 99) { Audio.sfx('error'); continue; }
        if (ITEMS[id].s != null && !G.party.some(c => canEquip(c, id)) && !(await yesNo(`Nobody in the party can equip ${ITEMS[id].n}. Buy it anyway?`, true))) continue;
        G.gold -= price(id) * n; G.inv[id] = (G.inv[id] || 0) + n; Audio.sfx('buy');
        if (ITEMS[id].s != null) { const w = G.party.map((c, i) => [c, i]).filter(([c]) => canEquip(c, id) && c.eq[ITEMS[id].s] != id); if (w.length) { const r = await choose([...w.map(([c]) => ({ t: 'Equip ' + c.name })), { t: 'Keep in bag', c: DIM }], { x: 40, y: 70, title: ITEMS[id].n }); if (r >= 0 && r < w.length) { swap(G, w[r][0], ITEMS[id].s, id); Audio.sfx('confirm'); } } }
      } else for (;;) {
        const ids = Object.keys(G.inv).map(Number).filter(i => !ITEMS[i].key); if (!ids.length) { await toast('You have nothing to sell.'); break; } const val = i => Math.max(1, Math.floor((ITEMS[i].p || 9000) / 2));
        const k = await choose(ids.map(i => ({ t: `${ITEMS[i].n} x${G.inv[i]}`, r: val(i), d: itemDesc(i), icon: (x, y) => drawIcon(ITEMS[i].i, x, y) })), { x: 4, y: 28, w: 194, max: 13, sel }); if (k < 0) break; sel = k; const id = ids[k]; if (!ITEMS[id].p && !(await yesNo(`${ITEMS[id].n} is one of a kind. Sell it anyway?`, true))) continue; G.gold += val(id); if (!--G.inv[id]) delete G.inv[id]; Audio.sfx('buy');
      }
      if (spell) break;
    }
  } finally { pop(l); }
}
