// Battle scene: animates the event lists from core.js.
import { g, IMG, VW, VH, win, text, tw, gauge, cursor, cell, monImg, whiten, cached, mk, GOLD, DIM, RED, GREEN, BLUE, WHITE, fill } from './gfx.js';
import { push, pop, frame, wait, hit, nextKey, held, takeTap, choose, yesNo, tick, opt, shake, flush, fadeTo, more, pressed } from './ui.js';
import { SPELLS, ITEMS, CLASSES, SKILLS, spellIcon } from './data.js';
import { newBattle, playRound, doRewind, alive, maxHp, maxMp, hourOf, covered, skillOf, HEALS, HOURS, HOUR_TIP, mpCost, rewards, gainXp, base } from './core.js';
import { Audio } from './audio.js';
const EL = { f: 'fire', i: 'ice', b: 'bolt', h: 'holy', d: 'dark', e: 'earth' }; export const els = s => [...s].map(c => EL[c]).join(', ');
// The elements of s that the party saw work or fail on a kind of foe. e is the Bestiary entry of the kind.
export const known = (e, s) => [...s || ''].filter(c => (e?.[2] || 0) >> 'fibhde'.indexOf(c) & 1).join('');
// The bestiary entry of a foe: [times beaten, scanned].
const note = (G, id) => G.dex[id] ||= [0, 0, 0];
export const HCOL = ['#ff9a5c', '#ffe35c', '#ff9ec7', '#8aa2ff'];
const ECOL = { fire: ['#fff3a0', '#ff9a30', '#e03a20'], ice: ['#fff', '#a8ecff', '#4a9ae8'], bolt: ['#fff', '#ffef70', '#b9a0ff'], holy: ['#fff', '#fff3b0', '#ffd674'], dark: ['#d890ff', '#7038b8', '#281048'], quake: ['#e8c890', '#a07848', '#604028'], wind: ['#fff', '#b8f0d0', '#70c8a0'], star: ['#fff', '#ffe890', '#ff9ec7'], heal: ['#fff', '#b8ffb0', '#58d878'], buff: ['#fff', '#9fd8ff', '#5c8cff'], debuff: ['#e0b0ff', '#a060d0', '#604080'], poison: ['#d8ff90', '#80c040', '#406020'], revive: ['#fff', '#ffe890', '#ffb050'], rewind: ['#fff', '#ffd674', '#c9a052'] };
export const drawIcon = (i, x, y) => IMG.icons && g.drawImage(IMG.icons, i * 8, 0, 8, 8, x, y, 8, 8);

export async function battle(G, ids, { bg = 'plains', boss = false, music, back = 0 } = {}) {
  const b = newBattle(G.party, ids, { hours: G.hours, rewind: !!G.inv[50], boss, back, hard: G.flags.hard }); b.inv = G.inv; if (G.flags.kept) b.foeRewound = 1; // Without Midnight, Odile cannot turn back.
  const parts = [], pops = [], seen = {}; let msg = '', msgT = 0, showDial = 1, menuFor = -1, targetSel = null, flash = 0, flashCol = '#fff', victory = false, dialA = 0;
  // Place the foes: big ones at the back, in columns from right to left.
  const F = b.foes.map(u => ({ u, img: monImg(u.id), hitImg: IMG['m_' + u.ref.s + '_a'], a: 1, dx: 0, white: 0, dead: 0, hp: u.hp, sh: u.hp, ko: !alive(u), step: 0 }));
  // The sort is in place, so that the foe list and the target cursor follow the order on the screen: the front column from top to bottom, then the next column.
  { const o = F.sort((p, q) => !!p.u.rear - !!q.u.rear || p.img.height - q.img.height), cols = []; let c = null;
    for (const f of o) { const h = f.img.height, cap = h > 90 ? 1 : h > 66 ? 1 : h > 50 ? 2 : F.length > 6 ? 4 : 3; if (!c || c.length >= c.cap || !!f.u.rear != !!c[0].u.rear || h > 66 != c[0].img.height > 66) cols.push(c = Object.assign([], { cap })); c.push(f); }
    const ws = cols.map(c => Math.max(...c.map(f => f.img.width)) + (c.length > 1 ? 14 : 4)), tot = ws.reduce((a, c) => a + c, 0), sq = Math.min(1, 212 / tot); let x = Math.min(214, 107 + tot * sq / 2);
    cols.forEach((c, i) => { const w = ws[i] * sq; c.forEach((f, k) => { const n = c.length; f.x = x - w / 2 + (n > 1 ? (k / (n - 1) - .5) * Math.max(16, Math.min(44, (212 - tot) / cols.length + 14)) : 0); f.y = n == 1 ? (f.img.height > 90 ? 134 : 124) : 97 + 35 * k / (n - 1) + (n == 2 ? 2 : 0); }); x -= w; }); }
  const P = b.party.map((u, i) => ({ u, x: 244 + i * 12, y: 95 + i * 13, dx: 0, pose: 0, white: 0, blink: 0, hp: u.hp, sh: u.hp, ko: !alive(u), w: null }));
  // The rules are one action ahead of the animation. sh is the HP and ko is the fall that the screen has shown so far: the bars, the foe list, the rows and the fallen pose follow them.
  const sync = () => [...P, ...F].forEach(v => { v.sh = v.u.hp; v.ko = !alive(v.u); }), behind = f => f.u.rear && F.some(q => !q.ko && !q.u.rear);
  const V = u => u.foe ? F.find(f => f.u == u) : P.find(p => p.u == u);
  const hpCol = (v, m) => v < m * .3 ? '#ff7a50' : '#6fdc7a';
  const center = v => v.u.foe ? [v.x + v.dx, v.y - v.img.height / 2] : [v.x + v.dx + 12, v.y - 14];
  const spd = () => [1, 1.6, 2.6][opt.speed - 1 | 0] * (held('a') || held('run') ? 2.5 : 1);
  const pause = async n => { let t = 0; while (t < n) { await frame(); t += spd(); } };
  const bgi = IMG['b_' + bg] || IMG.b_plains;
  const layer = push({
    full: 1,
    draw() {
      g.fillStyle = '#05050f'; g.fillRect(0, 0, VW, VH);
      g.drawImage(bgi, 0, 0, 320, 1, 0, 0, 320, 24); g.drawImage(bgi, 0, 24); g.drawImage(bgi, 0, 111, 320, 1, 0, 136, 320, 4);
      const h = hourOf(b); if (h >= 0) { g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .35; g.fillStyle = HCOL[h]; g.fillRect(0, 0, VW, 138); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      // Units, back to front.
      const all = [...F, ...P].sort((p, q) => p.y - q.y);
      for (const v of all) {
        g.fillStyle = 'rgba(4,4,16,.4)';
        if (v.u.foe) {
          if (v.a <= 0) continue; const { width: w, height: hh } = v.img, X = Math.round(v.x + v.dx - w / 2), bob = v.u.st.stop || v.dead ? 0 : Math.round(Math.sin(tick / 26 + v.x) * (hh > 66 ? 1.4 : .9)), Y = Math.round(v.y - hh), hi = v.pose && v.hitImg;
          g.beginPath(); g.ellipse(v.x + v.dx, v.y - 2, w * .4, 4, 0, 0, 7); g.fill();
          if (v.dead) { const k = v.dead; g.globalAlpha = 1 - k; for (let r = 0; r < hh; r += 2) g.drawImage(v.wh ||= whiten(v.img, '#c9a0ff'), 0, r, w, 1, X + Math.sin(r + k * 9) * k * 14, Y + r - k * 8, w, 1); g.drawImage(v.img, 0, 0, w, hh * (1 - k), X, Y, w, hh * (1 - k)); g.globalAlpha = 1; continue; }
          const au = v.u.tell && (v.wh4 ||= whiten(v.img, '#ff7a3c')), pulse = opt.calm ? .5 : .5 + .5 * Math.sin(tick / 6); if (au) { g.globalAlpha = .45 + .45 * pulse; for (const [a, c] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, 2], [2, -2], [-2, -2], [0, -4]]) g.drawImage(au, X + a, Y + bob + c, w, hh - bob); g.globalAlpha = 1; }
          if (hi && !v.u.st.stop) g.drawImage(hi, Math.round(v.x + v.dx - hi.width / 2), Math.round(v.y - hi.height)); else g.drawImage(v.white > 0 && Math.floor(v.white) % 4 < 2 && !opt.calm ? v.wh2 ||= whiten(v.img) : v.img, X, Y + bob, w, hh - bob);
          if (v.u.st.stop) { g.globalAlpha = .5; g.drawImage(v.wh3 ||= whiten(v.img, '#7088c0'), X, Y); g.globalAlpha = 1; }
          stIcons(v.u, v.x + v.dx, Y - 6);
          if (au) { g.globalAlpha = .12 + .22 * pulse; g.drawImage(au, X, Y + bob, w, hh - bob); g.globalAlpha = 1; }
        } else {
          const X = Math.round(v.x + v.dx), Y = Math.round(v.y - 32); if (v.blink > 0 && Math.floor(v.blink) % 4 < 2 && !opt.calm) continue;
          let pose = v.pose; if (v.ko) pose = 6; else if (!pose && !victory && (v.sh < maxHp(v.u) * .25 || v.u.st.sleep || v.u.st.poison && tick % 60 < 30)) pose = 5; if (victory && alive(v.u)) pose = tick % 40 < 20 ? 4 : 0;
          g.beginPath(); g.ellipse(X + 12, v.y - 1, 10, 3, 0, 0, 7); g.fill();
          if (v.w != null && pose == 2) cell2(IMG.weapons, v.w, X + 4, Y - 8, -1.2);
          cell(IMG.battlers, pose, v.u.cls, 24, 32, X, Y);
          if (v.w != null && pose == 3) cell2(IMG.weapons, v.w, X - 16, Y + 6, 0);
          if ((v.u.guard || v.u.cover) && alive(v.u)) { g.strokeStyle = 'rgba(159,216,255,.8)'; g.beginPath(); g.arc(X + 8, Y + 18, 14, 2, 4.3); g.stroke(); }
          if (menuFor == P.indexOf(v)) { g.fillStyle = GOLD; const o = Math.floor(tick / 10) % 3; g.fillRect(X + 8, Y - 9 + o, 7, 2); g.fillRect(X + 9, Y - 7 + o, 5, 1); g.fillRect(X + 10, Y - 6 + o, 3, 1); g.fillRect(X + 11, Y - 5 + o, 1, 1); }
          if (alive(v.u)) stIcons(v.u, X + 12, Y - 4);
        }
      }
      for (const q of parts) if (q.t >= 0) drawPart(q);
      if (flash > 0 && !opt.calm) fill(flashCol, Math.min(.8, flash));
      if (targetSel) for (const v of targetSel) { const [x] = center(v); const y = v.u.foe ? v.y - v.img.height * .5 : v.y - 18; cursor(x - (v.u.foe ? Math.min(v.img.width / 2, 40) + 8 : 24), y); }
      for (const q of pops) { const t = q.t, y = q.y - (t < 10 ? t * 1.6 : t < 18 ? 16 - (t - 10) * 1.2 : 6.4); if (/^\d+$/.test(q.s)) { g.save(); g.translate(Math.round(q.x), Math.round(y) - 6); g.scale(2, 2); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) text(q.s, a, c, '#10102c', .5); text(q.s, 0, 0, q.c, .5); g.restore(); } else { for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) text(q.s, q.x + a, y + c, '#10102c', .5); text(q.s, q.x, y, q.c, .5); } }
      // Panels
      win(0, 138, 116, 102); win(114, 138, 206, 102);
      const sel = u => targetSel?.some(v => v.u == u), up = F.filter(f => !f.ko), rh = Math.min(16, Math.floor(94 / (up.length || 1)));
      up.forEach((f, i) => { const Y = 143 + i * rh; if (sel(f.u)) { g.fillStyle = 'rgba(255,214,116,.14)'; g.fillRect(4, Y - 2, 108, rh); } text(f.u.n, 9, Y, sel(f.u) ? GOLD : behind(f) ? '#a9b2ea' : WHITE); gauge(9, Y + 10, 98, f.hp, f.u.mhp, hpCol(f.hp, f.u.mhp)); });
      b.party.forEach((c, i) => { const Y = 146 + i * 23, m = maxHp(c), v = P[i], hp = Math.round(v.hp), low = hp < m * .3; const on = targetSel ? sel(c) : menuFor == i; if (on) { g.fillStyle = 'rgba(255,214,116,.14)'; g.fillRect(118, Y - 3, 198, 21); } text(c.name, 122, Y, on ? GOLD : v.ko ? RED : WHITE); text(hp, 224, Y, !hp ? RED : low ? '#ffc26e' : WHITE, 1); text('/' + m, 225, Y, DIM); gauge(186, Y + 11, 66, v.hp, m, hpCol(v.hp, m)); const mm = maxMp(c); if (mm) { text(c.mp, 311, Y, BLUE, 1); text('MP', 262, Y, DIM); gauge(262, Y + 11, 49, c.mp, mm, '#5c9cff'); } const ks = Object.keys(c.st), st = ks[Math.floor(tick / 50) % ks.length]; if (c.hp && st) text(st == 'mute' ? 'silence' : st, 122, Y + 10, ['ward', 'haste', 'focus'].includes(st) ? GREEN : '#d8a0ff'); if (!c.hp) text('fallen', 122, Y + 10, RED); });
      if (showDial) dial();
      if (msg && msgT > 0) { const ls = msg.split('\n'), w = Math.max(90, ...ls.map(l => tw(l) + 24)); win((VW - w) / 2, 3, w, 7 + ls.length * 12); ls.forEach((l, i) => text(l, VW / 2, 9 + i * 12, undefined, .5)); }
    },
    update() {
      const s = spd();
      for (const q of parts) { q.t += Math.min(1.7, s * .8); if (q.t > 0) { q.x += q.vx || 0; q.y += q.vy || 0; q.vy += q.g || 0; } } for (let i = parts.length; i--;) if (parts[i].t > parts[i].life) parts.splice(i, 1);
      for (const q of pops) q.t += Math.min(1.6, s * .7); while (pops.length && pops[0].t > 42) pops.shift();
      for (const v of [...F, ...P]) { v.white -= s; v.blink -= s; } flash -= .05 * s; if (msgT > 0) msgT -= s;
      if (!opt.calm) for (const f of F) if (f.u.tell && alive(f.u)) { const { width: w, height: h } = f.img; parts.push({ x: f.x + R(-.45, .45) * w, y: f.y - R(0, .6) * h, vx: R(-.2, .2), vy: R(-2, -.8), s: R(2, 6), c: ECOL.fire[tick % 3], t: 0, life: 32 }); if (tick % 32 == 0) parts.push({ k: 'ring', x: f.x, y: f.y - h / 2, s: w * .8, inn: 1, c: '#ffb070', t: 0, life: 26 }); }
      for (const f of F) { const d = behind(f) || !f.u.rear ? -1 : 1; if (d > 0 ? f.step < 16 : f.step > 0) { f.step += d; f.x += d; } } // The back row steps up when the front falls.
      for (const p of [...P, ...F]) p.hp += Math.abs(p.sh - p.hp) < 1 ? p.sh - p.hp : (p.sh - p.hp) * .18;
      const h = b.hours.length ? (b.round % b.hours.length) : 0; const goal = b.hours.length ? b.hours[h] * Math.PI / 2 : -Math.PI / 2; let d = goal - dialA; d = Math.atan2(Math.sin(d), Math.cos(d)); dialA += d * .15;
    },
  });
  function cell2(img, i, x, y, r) { if (!img) return; g.save(); g.translate(x + 12, y + 12); g.rotate(-r); g.drawImage(img, i * 24, 0, 24, 24, -12, -12, 24, 24); g.restore(); }
  function stIcons(u, x, y) { const k = Object.keys(u.st); if (!k.length) return; const s = k[Math.floor(tick / 50) % k.length], c = { poison: '#a8e060', blind: '#888', mute: '#d8a0ff', sleep: '#9fd8ff', slow: '#c09060', stop: '#7088ff', ward: '#ffd674', haste: '#ff8a5c', focus: '#ffd674' }[s]; const q = { poison: '%', blind: '~', mute: 'x', sleep: 'z', slow: '-', stop: 'II', ward: '+', haste: '>>', focus: '*' }[s]; text(q, x, y - (s == 'sleep' ? tick / 12 % 4 : 0), c, .5); }
  function dial() {
    const x = 302, y = 19, h = hourOf(b); g.fillStyle = '#07081a'; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); g.fillStyle = '#c9a052'; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.fillStyle = '#1b1e4a'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill();
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, on = b.hours.includes(i); g.fillStyle = on ? HCOL[i] : '#3a3d66'; g.beginPath(); g.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, i == h ? 3.4 : 2.2, 0, 7); g.fill(); }
    g.strokeStyle = '#fff6cf'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(dialA) * 8, y + Math.sin(dialA) * 8); g.stroke(); g.lineWidth = 1; g.fillStyle = GOLD; g.fillRect(x - 1, y - 1, 2, 2);
    if (h >= 0) { if (!(msg && msgT > 0 && Math.max(...msg.split('\n').map(tw)) > 2 * (110 - tw(HOURS[h])))) text(HOURS[h], 282, 6, HCOL[h], 1); if (menuFor >= 0 && msgT <= 0) { text(HOUR_TIP[h], 282, 16, WHITE, 1); const n = b.hours[(b.round + 1) % b.hours.length]; if (n != h) text('next: ' + HOURS[n], 282, 26, HCOL[n], 1); } }
    if (b.rewind && b.round && menuFor >= 0) text('Rewind ready', 316, 37, GOLD, 1);
  }
  function drawPart(q) {
    const k = q.t / q.life; g.globalAlpha = k > .7 ? (1 - k) / .3 : 1; g.fillStyle = q.c;
    if (q.k == 'bolt') { g.strokeStyle = q.c; g.lineWidth = q.s; g.beginPath(); g.moveTo(q.x, 0); let X = q.x; for (let y = 10; y < q.y2; y += 10) { X = q.x + (Math.random() - .5) * 18; g.lineTo(X, y); } g.lineTo(q.x, q.y2); g.stroke(); g.lineWidth = 1; }
    else if (q.k == 'beam') { const w = q.s * Math.sin(Math.PI * k); g.globalAlpha *= .7; g.fillRect(q.x - w / 2, 0, w, q.y2); }
    else if (q.k == 'ring') { g.strokeStyle = q.c; g.beginPath(); g.ellipse(q.x, q.y, Math.max(.1, q.s * (q.inn ? 1 - k : k)), Math.max(.1, q.s * (q.inn ? 1 - k : k) * .5), 0, 0, 7); g.stroke(); }
    else if (q.k == 'shard') { g.beginPath(); g.moveTo(q.x, q.y - q.s * 2); g.lineTo(q.x + q.s, q.y); g.lineTo(q.x, q.y + q.s); g.lineTo(q.x - q.s, q.y); g.fill(); }
    else if (q.k == 'slash') { g.strokeStyle = q.c; g.lineWidth = 3 * (1 - k) + .5; const r = q.s, e = Math.min(1, k * 2.2); g.beginPath(); g.moveTo(q.x + r, q.y - r); g.lineTo(q.x + r - 2 * r * e, q.y - r + 2 * r * e); g.stroke(); g.lineWidth = 1; }
    else if (q.k == 'hand') { g.strokeStyle = q.c; g.lineWidth = 2; const a = -k * 12 + q.o; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + Math.cos(a) * q.s, q.y + Math.sin(a) * q.s); g.stroke(); g.lineWidth = 1; }
    else { const s = q.s * (q.k == 'grow' ? .4 + k : 1 - k * .5); g.fillRect(Math.round(q.x - s / 2), Math.round(q.y - s / 2), Math.ceil(s), Math.ceil(s)); }
    g.globalAlpha = 1;
  }
  const R = (a, c) => a + Math.random() * (c - a);
  function fx(a, vs) {
    const c = ECOL[a] || ECOL.holy; const add = o => parts.push({ t: 0, life: 30, vx: 0, vy: 0, s: 3, c: c[Math.floor(Math.random() * 3)], ...o });
    for (const v of vs) {
      const [x, y] = center(v), w = v.u.foe ? v.img.width / 2 : 10, h = v.u.foe ? v.img.height / 2 : 14, N = vs.length > 3 ? .6 : 1;
      if (a == 'fire') for (let i = 0; i < 34 * N; i++) add({ x: x + R(-w, w), y: y + h - R(0, 8), vx: R(-.3, .3), vy: R(-2.6, -.8), s: R(3, 9), t: -R(0, 16), k: 'dot' });
      else if (a == 'ice') { for (let i = 0; i < 16 * N; i++) add({ x: x + R(-w, w) + 20, y: y - 60 + R(-10, 10), vx: -1.1, vy: R(2.4, 3.6), s: R(2, 5), t: -R(0, 14), k: 'shard', life: 24 }); }
      else if (a == 'bolt') { for (let i = 0; i < 4; i++) add({ k: 'bolt', x: x + R(-w, w) * .6, y2: y + h, s: R(1, 3), t: -i * 5, life: 9 }); }
      else if (a == 'holy') { add({ k: 'beam', x, y2: y + h, s: w * 2 + 8, life: 34, c: '#fff3b0' }); add({ k: 'beam', x, y2: y + h, s: w, life: 34, c: '#fff' }); for (let i = 0; i < 14 * N; i++) add({ x: x + R(-w, w), y: y + R(-h, h), vy: R(-1, -.3), s: R(1, 3), t: -R(0, 20) }); }
      else if (a == 'dark') for (let i = 0; i < 30 * N; i++) { const q = R(0, 6.3), r = R(30, 50); add({ x: x + Math.cos(q) * r, y: y + Math.sin(q) * r, vx: -Math.cos(q) * r / 26, vy: -Math.sin(q) * r / 26, s: R(2, 7), t: -R(0, 10), life: 26 }); }
      else if (a == 'quake') { shake.v = 8; for (let i = 0; i < 16 * N; i++) add({ x: x + R(-w, w), y: y + h, vx: R(-1, 1), vy: R(-4, -2), g: .2, s: R(3, 8), t: -R(0, 10) }); }
      else if (a == 'wind') for (let i = 0; i < 18 * N; i++) add({ x: x - 40 + R(-10, 10), y: y + R(-h, h), vx: R(3, 5), vy: R(-.6, .6), s: R(1, 4), t: -R(0, 16), life: 22 });
      else if (a == 'star') { shake.v = 6; for (let i = 0; i < 12 * N; i++) add({ k: 'shard', x: x + 50 + R(-w, w), y: y - 90 + R(-20, 20), vx: -1.9, vy: 3.6, s: R(2, 6), t: -R(0, 22), life: 26 }); }
      else if (a == 'rewind') { for (let i = 0; i < 6; i++) add({ k: 'hand', x, y, s: 60 - i * 8, o: i, life: 40 }); }
      else if (a == 'debuff' || a == 'buff') { for (let i = 0; i < 4; i++) add({ k: 'ring', x, y: a == 'buff' ? y + h - i * 6 : y - h + i * 8, vy: a == 'buff' ? -.8 : .8, s: w + 10, t: -i * 5, inn: a == 'debuff', life: 24 }); }
      else for (let i = 0; i < 20 * N; i++) add({ x: x + R(-w, w), y: y + R(-4, h), vy: R(-1.6, -.5), s: R(1, 4), t: -R(0, 18) });
    }
    if (a == 'bolt') { flash = .5; flashCol = '#fff'; } if (a == 'fire' && vs.length > 2) { flash = .3; flashCol = '#ff7030'; }
    Audio.sfx(a == 'star' ? 'boom' : a == 'rewind' ? 'bell' : a);
  }
  const popn = (v, s, c) => { const [x, y] = center(v); const n = pops.filter(p => p.v == v && p.t < 12).length; pops.push({ v, s: '' + s, x: x + n * 10, y: y - n * 9, t: 0, c }); };
  const STN = { poison: 'Poison', blind: 'Blind', mute: 'Silence', sleep: 'Sleep', slow: 'Slow', stop: 'Stop', ward: 'Ward', haste: 'Haste', focus: 'Focus' };
  const aff = (w, r) => [w && 'Weak: ' + els(w), r && 'Resists: ' + els(r)].filter(Boolean).join('   '), learnt = u => { const e = G.dex[u.id], t = aff(known(e, u.ref.w), known(e, u.ref.r)); return t && '\n' + t; };
  const scanned = u => `${u.n}  ${u.hp}/${u.mhp}${covered(b, u) ? ' (back row)' : ''}\n` + (aff(u.ref.w, u.ref.r) || 'No weakness');
  async function play(ev) {
    let actor = null, first = true;
    for (const e of ev) {
      const v = e.t && V(e.t);
      if (e.e == 'act') {
        actor = V(e.u); msg = e.m || ''; msgT = e.m ? 70 : 0;
        if (e.u.foe) { actor.white = 8; await pause(9); if (!e.still) { actor.pose = 1; for (let i = 0; i < 5; i++) { actor.dx += 2; await pause(1); } } }
        else { actor.pose = 1; for (let i = 0; i < 6; i++) { actor.dx -= 3; await pause(1); } if (e.atk) { const w = ITEMS[e.u.eq[0]]; const wi = w ? [0, 2, 3, 4, 5, 6, 7, 8][[0, 1, 2, 3, 4, 5, 6, 7].indexOf(w.i)] ?? 0 : null; actor.w = w && w.i == 0 && w.a > 30 ? 1 : wi; actor.pose = 2; await pause(7); actor.pose = 3; await pause(3); } else if (e.cast) { actor.pose = 4; await pause(14); } else await pause(12); }
      } else if (e.e == 'fx') { const vs = e.ts.map(V); if (e.a == 'rewind') { flash = .7; flashCol = '#ffd674'; } fx(e.a, vs); await pause(26); }
      else if (e.e == 'dmg') {
        v.sh = Math.max(0, v.sh - e.v); const hitS = e.a == 'hit'; if (hitS) { const [x, y] = center(v); parts.push({ k: 'slash', x: x + 4, y, s: e.crit ? 26 : 16, c: e.crit ? '#ffef70' : '#fff', t: 0, life: 12 }); Audio.sfx(e.crit ? 'crit' : v.u.foe ? 'hit' : 'hurt'); if (e.crit) { flash = .35; flashCol = '#fff'; msg = 'Critical'; msgT = 40; } } else if (e.a == 'poison') { fx('poison', [v]); }
        if (v.u.foe) v.white = 10; else { v.blink = 14; v.pose = 5; shake.v = Math.min(7, 1 + 14 * e.v / maxHp(v.u)); }
        popn(v, e.v, e.crit ? '#ffef70' : v.u.foe ? WHITE : '#ffb0a0'); if (v.u.foe && e.aff) note(G, v.u.id)[2] |= 1 << 'fibhde'.indexOf(e.el); if (v.u.foe && e.aff) pops.push({ v, s: e.aff > 0 ? 'Weak' : 'Resisted', x: center(v)[0], y: center(v)[1] + 13, t: 12, c: e.aff > 0 ? GOLD : DIM }); await pause(hitS ? 12 : 5); if (!v.u.foe && v != actor) v.pose = 0;
      } else if (e.e == 'heal') { v.sh += e.v; if (e.v) popn(v, e.v, GREEN); await pause(6); }
      else if (e.e == 'mp') { popn(v, e.v + ' MP', BLUE); await pause(8); }
      else if (e.e == 'miss') { popn(v, e.m || 'Miss', DIM); Audio.sfx('miss'); await pause(8); }
      else if (e.e == 'st') { if (!e.off) { popn(v, STN[e.st], ['ward', 'haste', 'focus'].includes(e.st) ? '#9fd8ff' : '#e0b0ff'); await pause(9); } }
      else if (e.e == 'cover') { popn(v, e.m || 'Cover', '#9fd8ff'); await pause(8); }
      else if (e.e == 'steal') { Audio.sfx('buy'); msg = e.m; msgT = 60; await pause(30); }
      else if (e.e == 'cure') { popn(v, 'Cured', GREEN); await pause(8); }
      else if (e.e == 'rev') { v.sh = e.v; v.ko = false; popn(v, 'Revived', GOLD); await pause(12); }
      else if (e.e == 'die') { v.sh = 0; v.ko = true; if (v.u.foe) { const bs = v.u.ref.boss; Audio.sfx(bs ? 'boss_die' : 'enemy_die'); if (bs) { for (let k = 0; k < 10; k++) { shake.v = 6; if (k % 4 == 0) flash = .3; const [x, y] = center(v); for (let j = 0; j < 8; j++) parts.push({ x: x + R(-50, 50), y: y + R(-50, 50), vx: R(-1, 1), vy: R(-1, 1), s: R(4, 14), c: ['#fff', '#ffe890', '#ff9a30'][j % 3], t: 0, life: 20, k: 'grow' }); await pause(9); } } (async () => { for (let i = 1; i < 20; i += spd()) { if (alive(v.u)) { v.dead = 0; return; } v.dead = i / 20; await frame(); } if (!alive(v.u)) v.a = 0; else v.dead = 0; })(); await pause(bs ? 40 : 8); } else { v.pose = 0; await pause(12); } }
      else if (e.e == 'skip') { msg = e.u.foe || e.st == 'stop' ? `${e.u.name || e.u.n} cannot move.` : `${e.u.name} is asleep.`; msgT = 50; await pause(30); }
      else if (e.e == 'msg') { msg = e.m; msgT = 60; await pause(36); }
      else if (e.e == 'charge') { const [x, y] = center(V(e.u)); Audio.sfx('quake'); shake.v = 6; flash = .4; flashCol = '#ff7a3c'; for (let i = 0; i < 36; i++) { const q = R(0, 6.3), r = R(40, 70); parts.push({ x: x + Math.cos(q) * r, y: y + Math.sin(q) * r, vx: -Math.cos(q) * r / 28, vy: -Math.sin(q) * r / 28, s: R(2, 6), c: ECOL.fire[i % 3], t: -R(0, 20), life: 28 }); } msg = e.m; msgT = 1e9; for (let i = 0; i < 100; i++) await frame(); msgT = 0; }
      else if (e.e == 'scan') { note(G, v.u.id)[1] = 1; msg = scanned(v.u); msgT = 170; await pause(150); }
      else if (e.e == 'fled') { Audio.sfx('flee'); for (const p of P) if (alive(p.u)) p.pose = 1; for (let i = 0; i < 18; i++) { P.forEach(p => { if (alive(p.u)) p.dx += 5; }); await frame(); } }
      first = false;
    }
    sync(); if (actor) { await pause(6); if (actor.w != null) actor.w = null; actor.pose = 0; const n = Math.round(Math.abs(actor.dx) / 3); for (let i = 0; i < n && !b.fled; i++) { actor.dx += actor.dx > 0 ? -Math.min(3, actor.dx) : Math.min(3, -actor.dx); await pause(1); } if (!b.fled) actor.dx = 0; }
    await pause(6);
  }
  // heals: healing may also be aimed at the undead. Left and right then change sides.
  async function pickTarget(foes, all, def, heals, far) {
    const undead = heals ? F.filter(f => alive(f.u) && f.u.ref.un) : [], side = () => foes ? heals ? undead : F.filter(f => alive(f.u)) : P;
    let list = side(), i = list.findIndex(v => v.u == def); if (i < 0) i = Math.max(0, list.findIndex(v => covered(b, v.u) == !!far)); flush();
    const next = (axis, d) => { const o = [...list].sort((a, c) => center(a)[axis] - center(c)[axis] || center(a)[1 - axis] - center(c)[1 - axis]); i = list.indexOf(o[(o.indexOf(list[i]) + d + o.length) % o.length]); Audio.sfx('cursor'); };
    try {
      for (;;) {
        const u = list[i].u; targetSel = all ? list.filter(v => alive(v.u)) : [list[i]];
        msg = (!all && u.foe && G.dex[u.id]?.[1] ? scanned(u) : (all ? foes ? heals ? 'All undead' : 'All foes' : 'Whole party' : u.name || u.n) + (!all && u.foe && covered(b, u) ? ' (back row)' : '') + (!all && u.foe ? learnt(u) : '')) + (undead.length ? foes ? '\nRight: aim at the party' : '\nLeft: aim at the undead' : ''); msgT = 9; await frame();
        const t = takeTap(); if (t) {
          if (t[1] > 138) { const k = Math.floor((t[1] - 143) / 23); if ((heals || !foes) && t[0] > 114 && P[k]) return P[k].u; return null; }
          const q = [...list, ...foes ? heals ? P : [] : undead].map(v => { const [x, y] = center(v); return [Math.hypot(x - t[0], (y - t[1]) * .8), v]; }).sort((a, c) => a[0] - c[0])[0]; if (q[0] < 70) { Audio.sfx('confirm'); return q[1].u; }
        }
        const k = nextKey(), l = k == 'left', r = k == 'right';
        if (heals) { if (l && !foes || r && foes) { if (undead.length) { foes = !foes; list = side(); i = foes ? 0 : Math.max(0, P.findIndex(v => v.u == def)); Audio.sfx('cursor'); } else Audio.sfx('error'); continue; } }
        else if (!all && (l || r)) next(0, l ? -1 : 1);
        if (!all) { if (k == 'up') next(1, -1); if (k == 'down') next(1, 1); }
        if (k == 'a') { Audio.sfx('confirm'); return u; } if (k == 'b') { Audio.sfx('cancel'); return null; }
      }
    } finally { targetSel = null; msgT = 0; }
  }
  const fits = (s, t) => { const ok = t.foe || s.t == 'A' || (s.k == 'revive') != alive(t); if (!ok) Audio.sfx('error'); return ok; };
  async function command(c, i, cmds) {
    const mem = c.mem ||= {}, fallen = () => b.party.find(u => !alive(u));
    for (;;) {
      menuFor = i; const sk = skillOf(c), mage = CLASSES[c.cls].w || CLASSES[c.cls].b, rows = [{ t: 'Fight', k: 'fight' }];
      if (sk) rows.push({ t: SKILLS[sk].n, k: sk, off: sk == 'focus' && !!c.st.focus || sk == 'steal' && !b.foes.some(f => alive(f) && !f.robbed), tip: SKILLS[sk].d }); if (mage) rows.push({ t: 'Magic', k: 'magic', off: !c.sp.length || !!c.st.mute });
      const ch = b.foes.find(f => f.tell && alive(f)); rows.push({ t: 'Item', k: 'item' }, { t: 'Guard', k: 'guard', c: ch && '#ff9a70', tip: ch && `${ch.n} readies ${ch.ref.tell.n}.\nGuard blocks most of it.` }, { t: 'Flee', k: 'flee', off: boss });
      if (b.rewind) rows.push({ t: 'Rewind', k: 'rewind', off: !b.snap, c: b.snap ? GOLD : undefined });
      const n = await choose(rows, { x: 0, y: 138, w: 116, rowH: Math.floor(91 / rows.length), max: 7, wrap: false, sel: rows[mem.c]?.off ? 0 : mem.c || 0, onSel: i => { msg = rows[i].tip || ''; msgT = msg ? 1e9 : 0; } }); msgT = 0; if (n < 0) return null;
      const r = rows[n].k; mem.c = ['flee', 'rewind', 'focus'].includes(r) ? 0 : n; // Steal stays under the cursor until no foe has anything left. Then the row is off.
      if (r == 'fight' || r == 'steal') { const last = mem.t && alive(mem.t) ? mem.t : null, t = await pickTarget(true, false, r == 'steal' && (!last || last.robbed) ? F.find(f => alive(f.u) && !f.u.robbed)?.u : last, 0, c.d.bow); if (t) { mem.t = t; return { k: r, t }; } }
      else if (r == 'magic') {
        const sp = c.sp.filter(s => SPELLS[s].k != 'exit').sort((a, d) => a - d), hr = hourOf(b) == 3;
        const k = await choose(sp.map(s => ({ t: SPELLS[s].n, r: mpCost(b, SPELLS[s]), rc: hr ? HCOL[3] : BLUE, off: mpCost(b, SPELLS[s]) > c.mp, d: SPELLS[s].d, icon: (x, y) => drawIcon(spellIcon(s), x, y) })), { x: 4, y: 128, w: 312, cols: 2, max: 6, rowH: 13, sel: mem.s || 0 });
        if (k >= 0) { mem.s = k; const s = SPELLS[sp[k]], t = await pickTarget('eE'.includes(s.t), 'AE'.includes(s.t), 'eE'.includes(s.t) ? mem.t : s.k == 'revive' && fallen() || c, HEALS.includes(s.k), 1); if (t && !fits(s, t)) continue; if (t) { if (s.t == 'e') mem.t = t; return { k: 'magic', id: sp[k], t }; } }
      } else if (r == 'item') {
        // The items that earlier members chose in this round are held for them.
        const left = k => G.inv[k] - cmds.slice(0, i).filter(x => x && x.k == 'item' && x.id == k).length, it = Object.keys(G.inv).map(Number).filter(k => k < 50 && left(k) > 0 && !['tent', 'exit', 'repel', boss && 'smoke'].includes(ITEMS[k].u.k)); if (!it.length) { Audio.sfx('error'); continue; }
        const k = await choose(it.map(s => ({ t: ITEMS[s].n, r: left(s), d: ITEMS[s].d, icon: (x, y) => drawIcon(ITEMS[s].i, x, y) })), { x: 4, y: 128, w: 312, cols: 2, max: 6, rowH: 13 });
        if (k >= 0) { const s = ITEMS[it[k]].u; if (s.t == 'x') return { k: 'item', id: it[k] }; const t = await pickTarget('eE'.includes(s.t), 'AE'.includes(s.t), s.k == 'revive' && fallen() || c, HEALS.includes(s.k)); if (t && !fits(s, t)) continue; if (t) return { k: 'item', id: it[k], t }; }
      } else if (r != 'rewind' || await yesNo('Take back the last round? The watch does this once in a battle.', true)) return { k: r };
    }
  }
  async function rewindFx() { msg = 'Rewind'; msgT = 90; flash = .8; flashCol = '#ffd674'; Audio.sfx('bell'); for (let i = 0; i < 8; i++) parts.push({ k: 'hand', x: 160, y: 70, s: 110 - i * 12, o: i * .8, c: i % 2 ? '#ffd674' : '#fff', t: 0, life: 46 }); await pause(24); doRewind(b); sync(); F.forEach(f => { if (alive(f.u)) { f.dead = 0; f.a = 1; } }); P.forEach(p => { p.pose = 0; p.dx = 0; }); await pause(26); }

  Audio.music(music || (boss ? 'boss' : 'battle'), 1);
  P.forEach(p => p.dx = 70); await Promise.all([fadeTo(0, 14), (async () => { for (let i = 0; i < 14; i++) { P.forEach(p => { p.dx -= 5; p.pose = i % 6 < 3 ? 1 : 0; }); await frame(); } P.forEach(p => p.pose = 0); })()]);
  // A rewind to the first round brings its first strike or ambush back.
  const first = async () => { if (b.back) { msg = b.back > 0 ? 'You strike first!' : 'Ambush!'; msgT = 60; await pause(40); } };
  let result = null;
  while (!result) {
    let cmds = []; await first();
    if (window.__ai) cmds = await window.__ai(b); else for (let i = 0; i < 4 && b.back != -1;) {
      const c = b.party[i]; if (!alive(c) || c.st.sleep || c.st.stop) { cmds[i] = null; i++; continue; }
      const r = await command(c, i, cmds);
      if (!r) { let j = i - 1; while (j >= 0 && !cmds[j]) j--; if (j >= 0) i = j; continue; }
      if (r.k == 'rewind') { menuFor = -1; await rewindFx(); await first(); cmds = []; i = 0; continue; }
      cmds[i] = r; if (r.k == 'flee') { for (let j = i + 1; j < 4; j++) cmds[j] = alive(b.party[j]) ? { k: 'flee' } : null; break; } i++;
    }
    menuFor = -1;
    for (const ev of playRound(b, cmds)) { await play(ev); if (!b.party.some(alive) || !b.foes.some(alive) || b.fled) break; }
    if (b.fled) result = 'flee';
    else if (b.party.some(alive)) { if (!b.foes.some(alive)) result = 'win'; }
    else {
      await pause(30);
      if (b.rewind && b.snap) { menuFor = -1; await wait(50); const k = await choose(['Rewind the round', 'Accept the end'], { x: 85, y: 60, title: 'All have fallen', cancel: false }); if (k == 0) { await rewindFx(); continue; } }
      result = 'lose';
    }
  }
  if (result == 'win') {
    victory = true; P.forEach(p => { p.dx = 0; }); showDial = 0; const { xp, g: gold } = rewards(b); const live = b.party.filter(alive), each = xp;
    Audio.jingle('victory', null, 1); await wait(20); G.gold += gold; const ups = [];
    for (const c of live) { const h = maxHp(c), m = maxMp(c); if (gainXp(c, each)) ups.push([c, h, m]); }
    b.foes.forEach(u => { const e = note(G, u.id); e[0] = Math.min(127, e[0] + 1); });
    const drop = !boss && Math.random() < .14 ? [1, 1, 1, 15, 15, 9, 4, 6][Math.floor(Math.random() * 8)] : 0; if (drop) G.inv[drop] = Math.min(99, (G.inv[drop] || 0) + 1);
    const box = async (ls, guard) => { const l = push({ draw() { const h = 14 + ls.length * 12; win(50, 24, 220, h); ls.forEach((t, i) => text(t, VW / 2, 33 + i * 12, i ? undefined : GOLD, .5)); more(257, 18 + h); } }); await pressed(guard); pop(l); };
    await box(['Victory!', `${each} experience ${live.length < 4 ? 'per survivor' : 'each'}`, `${gold} gold`, ...(drop ? [`Found: ${ITEMS[drop].n}`] : [])], boss ? 30 : 10);
    if (ups.length) { Audio.sfx('buff'); await box(['Level up!', ...ups.map(([c, h, m]) => `${c.name}: Lv ${c.lv}  HP +${maxHp(c) - h}` + (maxMp(c) > m ? `  MP +${maxMp(c) - m}` : ''))], 15); }
  } else if (result == 'lose') { Audio.music('gameover'); await wait(60); }
  b.party.forEach(c => { const k = c.st.poison; c.st = k && alive(c) ? { poison: k } : {}; delete c.d; delete c.mem; c.guard = c.cover = 0; });
  if (result != 'lose') G.gold += b.stolen;
  await fadeTo(1, 16); pop(layer);
  return result;
}
