// Walking about: overworld, towns and dungeons.
import { g, IMG, VW, VH, tile, cell, text, tw, win, mk, recolor, cached, fill, GOLD, WHITE, whiten, wrapText, monImg } from './gfx.js';
import { push, pop, frame, wait, hit, held, anyDir, takeTap, say, yesNo, toast, tick, shake, fadeTo, flush, opt, choose } from './ui.js';
import { makeWorld, W, T, SITES, GATE, CANAL, idx, wrap, walkable, landable, backdropFor, isForest, zoneFor, noise } from './world.js';
import { getMap, DUNGEONS, LAMP } from './maps.js';
import { ZONES, ITEMS, CLASSES } from './data.js';
import { battle, HCOL } from './battle.js';
import { mainMenu, shop, portrait, journal, codeBox } from './menu.js';
import { EVENTS, cond, EPILOGUE, EPILOGUE2, EPILOGUE_K, EPILOGUE2_K, EPILOGUE_R, EPILOGUE2_R, objective } from './story.js';
import { maxHp, maxMp, alive, base, rnd, HOURS } from './core.js';
import { saveTo, encode, decode } from './save.js';
import { Audio } from './audio.js';

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const sea = t => t == T.sea || t == T.sea + 1;
const VAR = { [T.mount]: 21, [T.forest]: 22, [T.snowmt]: 23, [T.volc]: 24, [T.pine]: 25 };
const PORTR = { 14: 6, 12: 7, 26: 8, 15: 9, 30: 10 };

export function charFrame(img, row, dir, step, x, y) { // step: 0 stand, 1 or 2 legs
  const c = dir == 'up' ? 2 : dir == 'down' ? 0 : 4; const flip = dir == 'left' || (c < 4 && step == 2); cell(img, c + (step ? 1 : 0), row, 16, 16, x, y, flip);
}
export async function playField(G) {
  const world = makeWorld(); const F = { G, world }; let map = null, npcs = [], over = null, p = 0, mv = null, trail = [], danger = 0, limit = 26, busy = false, legs = 0, banner = 0, bannerT = '', cloud = 0;
  const openCanal = () => { for (let y = CANAL.y0; y <= CANAL.y1; y++) world[idx(CANAL.x, y)] = T.sea; }; F.openCanal = openCanal; if (G.flags.canal) openCanal();
  const siteAt = {}; for (const k in SITES) { const s = SITES[k]; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) siteAt[idx(s.x + a, s.y + b)] = k; }
  const isW = () => G.map == 'world';
  const ground = t => sea(t) ? 0 : t == T.river || t == T.river + 1 ? 1 : t == T.road ? 2 : t == T.desert ? 3 : t == T.ash || t == T.dead || t == T.volc ? 4 : t == T.marsh ? 5 : t == T.snow || t == T.pine || t == T.snowmt ? 7 : t == T.rock || t == T.bridgeH || t == T.bridgeV ? 0 : 6;
  const GT = [0, 0, T.road, T.desert, T.ash, T.marsh, T.grass, T.snow];
  // Ragged borders between terrains: masks cut from the ground tile.
  const edge = (gt, side, wet) => cached('e' + gt + side + wet, () => {
    const c = mk(16, 16), x = c.getContext('2d'); x.drawImage(IMG.overworld, GT[gt] * 16, 0, 16, 16, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16), P = d.data, jag = i => 2.2 + noise(i / 2.1, side * 7 + gt, 77) * 2.6;
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const [a, dist] = side == 0 ? [i, j] : side == 1 ? [j, 15 - i] : side == 2 ? [i, 15 - j] : side == 3 ? [j, i] : [0, Math.hypot(side == 4 || side == 7 ? i : 15 - i, side < 6 ? j : 15 - j) + .8]; const e = side < 4 ? jag(a) : 4, k = (j * 16 + i) * 4; if (dist < e) { if (dist > e - 1.1 && !wet) { P[k] *= .82; P[k + 1] *= .82; P[k + 2] *= .85; } if (dist > e - 1.1 && wet) { P[k] = P[k] * .6 + 90; P[k + 1] = P[k + 1] * .6 + 80; P[k + 2] = P[k + 2] * .6 + 50; } } else if (wet && dist < e + 1.2) { P[k] = 190; P[k + 1] = 226; P[k + 2] = 236; P[k + 3] = 170; } else P[k + 3] = 0; }
    x.putImageData(d, 0, 0); return c;
  });
  const cachedTiles = new Map();
  function worldTile(x, y, X, Y) {
    const i = idx(x, y); let t = world[i]; const an = Math.floor(tick / 40) % 2;
    let ti = t; if (sea(t)) ti = T.sea + (an ^ (x * 7 + y * 3 & 1)); else if (t == T.river) ti = T.river + an; else if (t == T.rock) ti = IMG.overworld.width > 320 ? 20 : T.mount; else if (VAR[t] && IMG.overworld.width > 336 && noise(x * 3.1, y * 2.7, 5) > .5) ti = VAR[t];
    tile(IMG.overworld, ti, X, Y); if (t == T.bridgeH || t == T.bridgeV) return;
    let o = cachedTiles.get(i); if (!o) { o = []; const m = ground(t), n = (a, b) => ground(world[idx(x + a, y + b)]), N = [n(0, -1), n(1, 0), n(0, 1), n(-1, 0)]; N.forEach((q, s) => { if (q > m && q > 1) o.push(edge(q, s, m < 2 ? 1 : 0)); });[[-1, -1, 4, 0, 3], [1, -1, 5, 0, 1], [1, 1, 6, 2, 1], [-1, 1, 7, 2, 3]].forEach(([a, b, s, u, v]) => { const q = n(a, b); if (q > m && q > 1 && N[u] <= m && N[v] <= m) o.push(edge(q, s, m < 2 ? 1 : 0)); }); cachedTiles.set(i, o); }
    for (const e of o) g.drawImage(e, X, Y);
  }
  const tintAt = () => { // The light of the Hours the party has restored.
    const h = G.hours; if (!h.length || G.flags.betrayed && !G.flags.refused && !G.flags.ended) return ['#c6c2ee', .8, .3]; const C = { 0: ['#ffa27c', .55, 0], 1: ['#fffbe8', .25, 0], 2: ['#ffc4d8', .5, 0], 3: ['#6f7fd8', .72, .1] }, k = G.steps / 140, a = C[h[Math.floor(k) % h.length]]; return a; };
  function sheetOf(m) { const s = IMG[m.sheet + '_' + m.id] || IMG[m.sheet]; return m.hue ? cached('sh' + m.id, () => recolor(s, m.hue)) : s; }
  // Each town flower bed gets its own petal colours. Leaves and soil keep the colours of the sheet.
  const bed = v => cached('bed' + map.id + v, () => {
    const c = mk(16, 16), x = c.getContext('2d'); x.drawImage(sheetOf(map), 32, 0, 16, 16, 0, 0, 16, 16);
    const a = x.getImageData(0, 0, 16, 16), d = a.data; x.drawImage(sheetOf(map), 0, 0, 16, 16, 0, 0, 16, 16); const q = x.getImageData(0, 0, 16, 16).data, petal = [[255, 96, 112], [255, 212, 84], [190, 140, 255], [255, 240, 220], [112, 176, 255]][v];
    for (let i = 0; i < d.length; i += 4) { const l = d[i] + d[i + 1] + d[i + 2]; if (Math.max(d[i], d[i + 1], d[i + 2]) > 170 && Math.abs(d[i] - q[i]) + Math.abs(d[i + 2] - q[i + 2]) > 24) petal.forEach((c, k) => { d[i + k] = c * l / 620; }); }
    x.putImageData(a, 0, 0); return c;
  });
  const offs = () => { const [a, b] = mv ? DIRS[mv] : [0, 0]; return [a * p * 16, b * p * 16]; };
  const cam = () => { const [ox, oy] = offs(); let x = Math.round(G.x * 16 + ox + 8 - VW / 2), y = Math.round(G.y * 16 + oy + 8 - VH / 2); if (map?.town && !map.dun) { x = Math.max(0, Math.min(map.w * 16 - VW, x)); y = Math.max(0, Math.min(map.h * 16 - VH, y)); } return [x, y]; };
  function draw() {
    const [ox, oy] = offs(), [cx, cy] = cam(); g.fillStyle = '#07081a'; g.fillRect(0, 0, VW, VH); const x0 = Math.floor(cx / 16), y0 = Math.floor(cy / 16), sx = x => x * 16 - cx, sy = y => y * 16 - cy;
    const step = mv ? (Math.floor(legs) % 2 ? 1 + (Math.floor(legs / 2) % 2) : 0) : 0, lead = G.party.find(alive) || G.party[0], PX = Math.round(G.x * 16 + ox) - cx, PY = Math.round(G.y * 16 + oy) - cy;
    if (isW()) {
      for (let y = y0; y <= y0 + 15; y++) for (let x = x0; x <= x0 + 20; x++) worldTile(x, y, sx(x), sy(y));
      if (!G.flags.corvane) { const x = near(GATE.x, G.x), y = GATE.y; charFrame(IMG.chars, 13, 'left', 0, sx(x), sy(y) - 2); }
      for (const k in SITES) { const s = SITES[k], x = near(s.x, G.x), y = near(s.y, G.y); if (sx(x) > -40 && sx(x) < VW + 8 && sy(y) > -40 && sy(y) < VH + 8) { if (k == 'ruin' && G.flags.airship) { } g.drawImage(IMG.sites, s.spr * 32, 0, 32, 32, sx(x), sy(y), 32, 32); } }
      const veh = (v, i) => { if (v) cell(IMG.vehicles, i, 0, 24, 24, sx(near(v.x, G.x)) - 4, sy(near(v.y, G.y)) - 6); };
      const an = Math.floor(tick / 16) % 2; if (G.mode != 'ship') veh(G.ship, 0); if (G.mode != 'air') veh(G.air, 6);
      const L = G.dir == 'left', V = (r, d, u) => cell(IMG.vehicles, G.dir == 'down' ? d : G.dir == 'up' ? u : r, 0, 24, 24, PX - 4, PY - 6, L);
      if (G.mode == 'ship') V(0 + an, 2, 3); else if (G.mode == 'air') { g.fillStyle = 'rgba(5,5,20,.35)'; g.beginPath(); g.ellipse(PX + 8, PY + 14, 9, 3, 0, 0, 7); g.fill(); g.save(); g.translate(0, -14 * lift + Math.sin(tick / 18) * 1.5 * lift); V(6 + an, 8, 9); g.restore(); }
      else { const t = world[idx(G.x, G.y)]; if (t == T.river) V(4, 5, 5); else { charFrame(IMG.chars, lead.cls, G.dir, step, PX, PY - 2); if (isForest(t) && !mv) { g.save(); g.beginPath(); g.rect(PX, PY + 8, 16, 8); g.clip(); worldTile(G.x, G.y, PX, PY); g.restore(); } } }
      const [c, a, ds] = tintAt(); if (ds) { g.globalCompositeOperation = 'saturation'; g.globalAlpha = ds; g.fillStyle = '#808080'; g.fillRect(0, 0, VW, VH); } g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    } else {
      const S = sheetOf(map), an = Math.floor(tick / 36) % 2, town = map.town && !map.dun;
      for (let y = y0; y <= y0 + 15; y++) for (let x = x0; x <= x0 + 20; x++) { const X = sx(x), Y = sy(y), out = x < 0 || y < 0 || x >= map.w || y >= map.h; if (out) { tile(S, town ? (map.id == 'castle' || map.over[map.w - 1] == 8 ? 8 : 0) : 3, X, Y); if (town && map.id != 'castle' && map.over[map.w - 1] != 8) { const wl = map.base[0] == 5 && x < 0; if (wl) tile(S, 5 + an, X, Y); else tile(S, 3, X, Y); } continue; } const i = y * map.w + x; let b = map.base[i]; if (town ? b == 5 : b == 6) b += an; if (town && b == 2) { const h = ((x * 7919 ^ y * 6271) >>> 3) % 10; cell(bed(h % 5), 0, 0, 16, 16, X, Y, h > 4); } else tile(S, b, X, Y); if (map.over[i] >= 0) { tile(S, map.over[i], X, Y); if (map.id == 'castle' && map.over[i] == 8) { g.fillStyle = 'rgba(8,8,34,.62)'; g.fillRect(X, Y, 16, 16); } } if (!town && b < 3 && map.base[i - map.w] >= 3 && map.base[i - map.w] < 6) { g.fillStyle = 'rgba(5,5,20,.28)'; g.fillRect(X, Y, 16, 4); } if (map.ev[x + ',' + y]?.lock && !G.flags.unlocked) tile(IMG.objects, 3, X, Y); }
      if (map.clock) {
        const X = sx(map.clock[0]) + 8, Y = sy(map.clock[1]) + 8; handA += (hand * Math.PI / 2 - handA) * .2;
        if (map.gates) { greatClock(X, Y, 46, [[handA, 38, '#f4ecd8', 3]]); for (let k = 0; k < 4; k++) { const a = X + Math.sin(k * Math.PI / 2) * 46, b = Y - Math.cos(k * Math.PI / 2) * 46; pt(a - 3, b - 3, '#10102c', 7); pt(a - 2, b - 2, HCOL[3 - k], 5); } }
        else greatClock(X, Y, 66, [[6.18, 54, '#f4ecd8', 2], [6.26, 30, '#d9b45a', 3], [tick % 60 < 10 ? .1 : 0, 60, '#ff6a5c', 1]]);
      }
      for (const k in map.gates) { const [x, y] = k.split(',').map(Number), d = map.gates[k], X = sx(x), Y = sy(y); if (d != hand % 4) { tile(IMG.objects, 2, X, Y); pt(X + 5, Y + 6, '#10102c', 6); pt(X + 6, Y + 7, HCOL[3 - d], 4); } else { pt(X, Y + 6, HCOL[3 - d], 3); pt(X + 13, Y + 6, HCOL[3 - d], 3); } }
      for (const [x, y, n] of map.levers || []) { cell(IMG.objects, 9, 0, 16, 16, sx(x), sy(y), (hand >> n - 1) % 2); for (let k = 0; k < n; k++) pt(sx(x) + 9 - n * 2 + k * 4, sy(y) + 12, GOLD, 2); }
      if (map.dial) tile(IMG.objects, 8, sx(map.dial[0]), sy(map.dial[1]));
      for (const [x, y, k] of map.lamps || []) { const X = sx(x) + 6, Y = sy(y); pt(X, Y, LAMP[k], 4); pt(X + 1, Y - 1, LAMP[k], 2); pt(X + 1, Y + 4, LAMP[k], 2); pt(X + 1, Y + 1, '#fff', 1); }
      for (const [x, y] of map.beds || []) tile(IMG.town, 35, sx(x), sy(y));
      if (map.drill) for (let k = 0; k < 4; k++) tile(IMG.objects, 12 + k, sx(map.drill[0] + k % 2), sy(map.drill[1] - 1 + (k >> 1)));
      map.chests.forEach((c, i) => tile(IMG.objects, G.chests.has(ck(i)) ? 1 : 0, sx(c.x), sy(c.y)));
      if (map.altar) { tile(IMG.objects, 4 + Math.floor(tick / 30) % 2, sx(map.altar[0]), sy(map.altar[1])); }
      // A person on a bed tile lies in it: only the head shows, on the pillow.
      const list = npcs.map(n => ({ y: n.y * 16 + n.py, d: () => n.mon ? g.drawImage(monImg('gerald'), sx(n.x), sy(n.y) + Math.floor(tick / 24) % 2, 16, 15 - Math.floor(tick / 24) % 2) : map.over[n.y * map.w + n.x] == 35 ? g.drawImage(IMG.chars, 0, n.s * 16, 16, 10, sx(n.x), sy(n.y) - 1, 16, 10) : charFrame(IMG.chars, n.s < IMG.chars.height / 16 ? n.s : n.s == 31 ? 26 : 20, n.dir, n.mvg ? Math.floor(tick / 8) % 2 ? 1 : 0 : 0, sx(n.x) + n.px, sy(n.y) + n.py - 3) }));
      if (bossHere()) { const [bx, by, id] = map.boss; list.push({ y: by * 16, d: () => { if (id == 'corvane') { charFrame(IMG.chars, 26, 'down', 0, sx(bx), sy(by) - 3); charFrame(IMG.chars, 14, 'down', 0, sx(bx) + 16, sy(by) - 6); } else if (id == 'odile') G.flags.refused || G.flags.odile ? tile(IMG.objects, 6 + Math.floor(tick / 24) % 2, sx(bx), sy(by) - 3) : charFrame(IMG.chars, 14, 'down', 0, sx(bx), sy(by) - 3 + Math.round(Math.sin(tick / 20) * 2)); else tile(IMG.objects, 10, sx(bx), sy(by) - 3 + Math.floor(tick / 24) % 2); } }); }
      if (map.id == 'void' && map.floor < 4 && !G.flags['echo' + map.floor]) { const [ex, ey] = map.end; list.push({ y: ey * 16, d: () => tile(IMG.objects, 10, sx(ex), sy(ey) - 3 + Math.floor(tick / 24) % 2) }); }
      const alv = G.party.filter(alive); for (let k = 3; k >= 1; k--) { const t = trail[k - 1], c = (alv.length ? alv : G.party)[k]; if (!t || !c) continue; const x = t.x + (t.tx - t.x) * p, y = t.y + (t.ty - t.y) * p; if (Math.hypot(x - G.x - ox / 16, y - G.y - oy / 16) < .3 && !mv) continue; list.push({ y: y * 16 - k * .01, d: () => charFrame(IMG.chars, c.cls, t.dir, mv ? step : 0, sx(x), sy(y) - 3) }); }
      list.push({ y: G.y * 16 + oy, d: () => charFrame(IMG.chars, lead.cls, G.dir, step, PX, PY - 3) }); list.sort((a, b) => a.y - b.y).forEach(o => o.d());
      if (map.dark) { const r = g.createRadialGradient(VW / 2, VH / 2, 30, VW / 2, VH / 2, 175 + Math.sin(tick / 24) * 3); r.addColorStop(0, 'rgba(6,6,24,0)'); r.addColorStop(.55, 'rgba(6,6,24,.28)'); r.addColorStop(1, 'rgba(6,6,24,.86)'); g.fillStyle = r; g.fillRect(0, 0, VW, VH); }
      g.globalCompositeOperation = 'lighter'; for (const [x, y, k] of map.lamps || []) { const X = sx(x) + 8, Y = sy(y) + 2, R = 46 + (opt.calm ? 0 : Math.sin(tick / 14 + k) * 2), r = g.createRadialGradient(X, Y, 1, X, Y, R); r.addColorStop(0, LAMP[k] + '70'); r.addColorStop(1, LAMP[k] + '00'); g.fillStyle = r; g.fillRect(X - R, Y - R, R * 2, R * 2); } g.globalCompositeOperation = 'source-over';
      if (map.gates) { const s = 'Hand: ' + HOURS[3 - hand % 4], w = tw(s) + 16; win(318 - w, 218, w, 18); text(s, 310, 223, HCOL[3 - hand % 4], 1); }
      if (town && !map.dark && !G.flags.ended) { const [c, a] = tintAt(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a * .6; g.fillStyle = c; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    }
    if (!G.flags.quest && !isW()) { const s = document.body.classList.contains('touch') ? 'Pad: walk    A: talk    Menu: menu' : 'Arrows: walk    Z: talk    M: menu', w = tw(s) + 20; win((VW - w) / 2, VH - 24, w, 20); text(s, VW / 2, VH - 18, WHITE, .5); }
    if (hurtT > 0) fill(hurtC, opt.calm ? .1 : hurtT * .045);
    if (banner > 0) { const w = tw(bannerT) + 28, y = Math.min(6, 6 - (banner > 110 ? (banner - 110) * 3 : banner < 10 ? (10 - banner) * 3 : 0)); win((VW - w) / 2, y, w, 20); text(bannerT, VW / 2, y + 6, WHITE, .5); }
  }
  // The great clock is drawn in points, so that it stays as sharp as the tiles.
  const pt = (x, y, c, s = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), s, s); };
  const ray = (X, Y, a, r0, r1, c, s) => { for (let r = r0; r <= r1; r++) pt(X + Math.sin(a) * r, Y - Math.cos(a) * r, c, s); };
  function greatClock(X, Y, R, hands) {
    for (let a = 0; a < 6.3; a += .7 / R) { pt(X + Math.sin(a) * R, Y - Math.cos(a) * R + 1, '#2a2140'); pt(X + Math.sin(a) * R, Y - Math.cos(a) * R, '#d9b45a'); }
    for (let k = 0; k < 12; k++) ray(X, Y, k * Math.PI / 6, R - (k % 3 ? 4 : 7), R - 2, '#d9b45a', k % 3 ? 1 : 2);
    for (const [a, n, c, s] of hands) ray(X - (s >> 1), Y - (s >> 1), a, 0, n, c, s); pt(X - 2, Y - 2, '#d9b45a', 4);
  }
  // The great hand of the Clock Tower: 0 Midnight, 1 Dawn, 2 Noon, 3 Dusk. It is not saved, and it goes back to Midnight when the party enters the floor.
  let hand = 0, handA = 0;
  let lift = 0; const near = (v, r) => { const d = wrap(v - r + W / 2) - W / 2; return r + d; };
  const ck = i => `${G.map}:${G.floor}:${i}`; const bossHere = () => map?.boss && !(map.boss[2] == 'odile' ? G.flags.ended : G.flags[map.boss[2]]);
  const showBanner = s => { bannerT = s; banner = 120; };
  F.refresh = () => { npcs = isW() ? [] : map.npcs.filter(n => cond(G, n.if)); }; F.place = () => isW() ? 'Aevum' : map.name; F.floor = () => map?.dark ? map : null;
  const here = () => F.place() + (map?.multi ? ', floor ' + (G.floor + 1) : '');
  // The floor map: the party remembers the ground near its path, in blocks of 4 by 4 tiles.
  const see = () => { if (!map?.dark) return; const s = G.seen[G.map + ':' + G.floor] ||= []; for (let i = 0; i < 100; i++) if (Math.hypot(i % 10 * 4 + 1.5 - G.x, (i / 10 | 0) * 4 + 1.5 - G.y) < 6) s[i] = 1; };
  F.canSave = () => isW() ? G.mode != 'air' : map.town; F.canCamp = () => isW() && G.mode == 'walk' && world[idx(G.x, G.y)] != T.river; F.canExit = () => !!map?.dun;
  function music() { Audio.music(!isW() ? map.id == 'castle' && G.flags.betrayed && !G.flags.ended ? 'odile' : map.music : G.mode == 'ship' ? 'ship' : G.mode == 'air' ? 'airship' : G.hours.length && (!G.flags.betrayed || G.flags.refused) ? 'overworld2' : 'overworld', 2); }
  function place(id, floor, at) {
    G.map = id; G.floor = floor || 0; p = 0; mv = null; hand = handA = 0; cachedTiles.clear(); if (id != 'world') { map = getMap(id, floor); const [x, y, d] = at || map.start; G.x = x; G.y = y; G.dir = d || 'down'; } else { map = null; if (at) [G.x, G.y] = at, G.dir = at[2] || 'down'; }
    trail = [1, 2, 3].map(() => ({ x: G.x, y: G.y, tx: G.x, ty: G.y, dir: G.dir })); F.refresh(); danger = 0; limit = 18 + rnd(24); see();
  }
  F.warp = async (id, floor, at) => { place(id, floor, at); music(); showBanner(here()); };
  const siteFor = id => SITES[id == 'void' ? 'observatory' : id];
  F.warpOut = () => { const s = siteFor(G.map); G.mode = G.map == 'sunken' ? 'ship' : 'walk'; place('world', 0, [s.x, G.map == 'sunken' ? s.y + 2 : s.y + 2, 'down']); if (G.mode == 'ship') G.ship = { x: G.x, y: G.y }; music(); };
  F.leave = async () => { Audio.sfx('step_stairs'); await fadeTo(1, 12); F.warpOut(); await fadeTo(0, 12); F.autosave(); };
  F.autosave = () => { if (G.party.some(alive)) { lastGood = encode(G); saveTo('auto', G); } }; let lastGood = null;
  F.heal = () => G.party.forEach(c => { c.hp = maxHp(c); c.mp = maxMp(c); c.st = {}; }); F.halfHeal = () => G.party.forEach(c => { c.hp = Math.max(c.hp, Math.floor(maxHp(c) * .8)); c.mp = Math.max(c.mp, Math.floor(maxMp(c) * .7)); c.st = {}; });
  // Sleep heals the living. Only a church bell, Phoenix Ash or Rouse wakes the fallen.
  F.rest = async () => { await fadeTo(1, 20); Audio.jingle('inn'); await wait(150); G.party.forEach(c => { if (alive(c)) { c.hp = maxHp(c); c.mp = maxMp(c); c.st = {}; } }); await fadeTo(0, 20); };
  F.give = async (id, quiet) => { G.inv[id] = Math.min(99, (G.inv[id] || 0) + 1); Audio.jingle('fanfare_item'); await toast(`Received: ${ITEMS[id].n}!\n${ITEMS[id].s != null ? '' : ITEMS[id].d}`.trim(), 40); };
  F.dock = () => { const s = SITES.saltmere; for (let r = 1; r < 9; r++) for (let dy = -2; dy < 4; dy++) for (const x of [s.x - r]) if (sea(world[idx(x, s.y + dy)]) && walkable(world[idx(x + 1, s.y + dy)])) return { x, y: s.y + dy }; return { x: s.x - 4, y: s.y }; };
  F.battle = async (ids, o = {}) => {
    busy = true; Audio.sfx('encounter'); if (!opt.calm) for (let i = 0; i < 2; i++) { await fadeTo(.5, 7, '#fff'); await fadeTo(0, 7, '#fff'); } await fadeTo(1, opt.calm ? 24 : 10);
    const bg = o.bg || (isW() ? backdropFor(world[idx(G.x, G.y)]) : map.backdrop || 'plains'); const r = await battle(G, ids, { ...o, bg });
    if (r == 'lose') { await gameOver(); return 'lose'; } music(); await fadeTo(0, 14); flush(); return r;
  };
  async function gameOver() { defeats++; await fadeTo(1, 1); const l = push({ full: 1, draw() { fill('#05050f'); text('The clock runs down.', VW / 2, 90, GOLD, .5); } }); await fadeTo(0, 30); await wait(60); const k = await choose(['Turn back the clock', 'Return to the title'], { x: 90, y: 120, cancel: false, desc: 'Back to your last footprint. Experience stays.' }); await fadeTo(1, 20); pop(l); if (k == 0 && lastGood) { const N = decode(lastGood), was = G.party, seen = G.seen; for (const q in G) delete G[q]; Object.assign(G, N, { seen }); for (const c of G.party) { const o = was.find(o => o.name == c.name && base(o) == base(c)); if (o && o.xp > c.xp) { c.xp = o.xp; c.lv = o.lv; } } F.heal(); place(G.map, G.floor, [G.x, G.y, 'down']); G.mode = isW() && G.ship && G.ship.x == G.x && G.ship.y == G.y ? 'ship' : 'walk'; music(); F.autosave(); await fadeTo(0, 20); dead = true; } else quit = true; }
  let quit = false, dead = false, defeats = 0;
  F.promote = async () => { await fadeTo(1, 30, '#fff'); G.party.forEach(c => { if (c.cls < 6) c.cls += 6; }); F.heal(); Audio.jingle('levelup'); await fadeTo(0, 40, '#fff'); for (const c of G.party) await toast(`${c.name} is now ${/^[AEIOU]/.test(CLASSES[c.cls].n) ? 'an' : 'a'} ${CLASSES[c.cls].n}!`, 20); };
  // A story picture behind the text. No name takes it away.
  let scene = null;
  F.scene = async (k, cut) => { const old = scene; if (old && !k && !cut) await fadeTo(1, 16); if (old) { pop(old); scene = null; } if (!k) { if (old && !cut) await fadeTo(0, 16); return; } let a = 0; const im = IMG['s_' + k]; scene = push({ full: 1, draw() { fill('#05050f'); g.globalAlpha = a = Math.min(1, a + .04); g.drawImage(im, 0, 10); g.globalAlpha = 1; } }); flush(); await fadeTo(0, 20); await wait(40); };
  F.ending = async () => {
    Audio.music('ending'); const im = push({ full: 1, draw() { fill('#05050f'); g.globalAlpha = Math.min(1, im.a); g.drawImage(IMG[im.k], 0, im.k == 'title' ? 0 : 0); g.globalAlpha = 1; im.a += .01; } }); im.k = 'title'; im.a = 0; await fadeTo(0, 40);
    const [first, last, pic] = G.flags.refused ? [EPILOGUE_R, EPILOGUE2_R, 's_letgo'] : G.flags.kept ? [EPILOGUE_K, EPILOGUE2_K, 's_letgo'] : [EPILOGUE, EPILOGUE2, 'ending'];
    for (const s of first) { const w = s.startsWith('Wren') ? 9 : s.startsWith('Odile:') ? 6 : null; if (s.startsWith('Midnight')) { for (let i = 0; i < 12; i++) { Audio.sfx('bell'); shake.v = 2; await wait(34); } } await say(s, { port: w == null ? null : portrait(w) }); }
    await fadeTo(1, 50, '#fff'); im.k = pic; im.a = .5; await fadeTo(0, 80, '#fff'); await wait(60);
    for (const s of last) await caption(s, 172);
    await caption('HOURBOUND', 172, 150); for (const s of ['Story, design and code: Claude', 'Pixel art: Codex      Music: Muse', 'Directed by a human', 'Thanks to Ratspeak', `Your time: ${Math.floor(G.time / 216000)} h ${Math.floor(G.time / 3600) % 60} min`]) await caption(s, 172, 130);
    let t = 1; const e = push({ draw() { text('THE END', VW / 2, 184, GOLD, .5); if (tick % 60 < 40) text('Press a button', VW / 2, 206, WHITE, .5); } }); flush(); for (let i = 0; ; i++) { await frame(); if (i > 60 && (hit('a') || hit('b') || takeTap())) break; } await fadeTo(1, 60); pop(e); pop(im); G.flags.betrayed = 1; for (const i of [55, 56, 57, 58]) delete G.inv[i]; place('castle', 0, [15, 12, 'up']); F.heal();
    if (!saveTo('save', G)) await codeBox('The clock runs', 'This browser blocks saves. Copy this letter to keep the finished journey.', encode(G)); quit = true;
  };
  async function caption(s, y, n = 210) { const ls = wrapText(s, 290); let a = 0; const l = push({ draw() { g.globalAlpha = Math.min(1, a); ls.forEach((t, i) => text(t, VW / 2, y + 8 + i * 13, WHITE, .5)); g.globalAlpha = 1; } }); flush(); for (let i = 0; i < n; i++) { a = i < 30 ? i / 30 : i > n - 24 ? (n - i) / 24 : 1; await frame(); if (i > 20 && i < n - 26 && (hit('a') || takeTap())) i = n - 25; } pop(l); }
  const npcAt = (x, y) => npcs.find(n => n.x == x && n.y == y || n.tx == x && n.ty == y && n.mvg);
  // Odile stands to the right of Corvane.
  const bossAt = (x, y) => bossHere() && map.boss[1] == y && (map.boss[0] == x || map.boss[2] == 'corvane' && map.boss[0] + 1 == x);
  function blocked(x, y) { if (x < 0 || y < 0 || x >= map.w || y >= map.h) return true; const i = y * map.w + x; if (map.solid[i]) return true; if (map.chests.some(c => c.x == x && c.y == y)) return true; if (npcAt(x, y)) return true; if (bossAt(x, y)) return true; if (map.ev[x + ',' + y]?.lock && !G.flags.unlocked) return true; const d = map.gates?.[x + ',' + y]; return d != null && d != hand % 4; }
  function canGo(x, y) {
    if (!isW()) return !blocked(x, y); const t = world[idx(x, y)], c = world[idx(G.x, G.y)], X = wrap(x), Y = wrap(y);
    if (G.mode == 'air') return true; if (G.mode == 'ship') { if (siteAt[idx(x, y)] == 'sunken') return true; return sea(t) || walkable(t); }
    if (X == GATE.x && Y == GATE.y && !G.flags.corvane) return false; if (G.ship && G.ship.x == X && G.ship.y == Y) return true;
    if (t == T.river) return !!G.flags.boat; return walkable(t);
  }
  // People walk only where there is space on every side, so that they never block a passage.
  const roomy = (x, y, n) => { for (let i = 0; i < 9; i++) { const a = x - 1 + i % 3, b = y - 1 + (i / 3 | 0); if ((a != n.x || b != n.y) && blocked(a, b)) return false; } return true; };
  async function enterSite(k) {
    if (k == 'ruin') { if (!G.flags.airship && G.flags.skystone) { await say('Just sand. The Skystone is pulling straight down.'); shake.v = 8; Audio.sfx('quake'); await wait(50); Audio.sfx('boom'); await fadeTo(1, 20, '#fff'); G.flags.airship = 1; const s = SITES.ruin; G.air = { x: s.x, y: s.y + 3 }; Audio.jingle('fanfare_item'); await fadeTo(0, 40, '#fff'); await say('The sand splits, and a ship comes up out of it. The Skylark!|Stand on the deck and confirm to take off. Confirm again to land on open ground.'); } else await say(G.flags.airship ? 'An empty hangar, half full of sand.' : 'An old skyport. Something big is buried here.'); return; }
    if (k == 'tower' && !(G.flags.dusk && G.flags.noon && G.flags.dawn)) return say('Three sockets in the door: Dusk, Noon and Dawn. You don\'t have them all.');
    if (k == 'sunken' && !G.flags.airbell) return say('A spire sticks out of the water. The door is a long way down. You\'d drown.');
    if (k == 'observatory' && G.flags.betrayed && !G.flags.ended) { if (!(await yesNo('The whole Observatory is turning. Go in?'))) return; k = 'void'; } else if (k == 'observatory' && !G.flags.quest) return say('Barred. Somebody is moving about inside.');
    // The party can skip the floors of the last dungeon only after it climbed them once.
    const top = k == 'void' && G.flags.echo3 && await yesNo('A brass dial by the door points up, to the last stair. Turn it?');
    Audio.sfx('step_stairs'); await fadeTo(1, 12); if (G.mode == 'ship') G.ship = { x: wrap(G.x), y: wrap(G.y) }; await F.warp(k, top ? 4 : 0); await fadeTo(0, 12); F.autosave();
  }
  async function arrive() {
    G.steps++; see(); if (isW()) {
      G.x = wrap(G.x); G.y = wrap(G.y); const i = idx(G.x, G.y), t = world[i];
      if (G.mode == 'air') return; if (G.mode == 'ship') { if (siteAt[i] == 'sunken') { G.x = wrap(G.x - DIRS[G.dir][0]); G.y = wrap(G.y - DIRS[G.dir][1]); G.ship = { x: G.x, y: G.y }; return enterSite('sunken'); } if (!sea(t)) { G.mode = 'walk'; music(); } else G.ship = { x: G.x, y: G.y }; }
      else if (G.ship && G.ship.x == G.x && G.ship.y == G.y) { G.mode = 'ship'; Audio.sfx('ship_horn'); music(); return; }
      if (G.mode == 'walk' && siteAt[i]) { const [a, b] = DIRS[G.dir], k = siteAt[i]; const bx = wrap(G.x - a), by = wrap(G.y - b); if (k == 'ruin' || k == 'tower') { G.x = bx; G.y = by; trail.length = 0; } return enterSite(k); }
      encounter(zoneFor(G.x, G.y, t), t == T.road ? .4 : G.mode == 'ship' ? .55 : isForest(t) ? 1.25 : .9);
    } else {
      const e = map.ev[G.x + ',' + G.y]; if (e) { if (e.shop) { G.y++; G.dir = 'down'; trail.forEach(t => { t.x = t.tx = G.x; t.y = t.ty = G.y; }); await shop(G, F, e.shop, e.town); music(); return; } if (e.leave) return F.leave(); if (e.go) { if (map.id == 'void' && map.end[0] == G.x && map.end[1] == G.y && map.floor < 4) { if (!(await EVENTS.echo(F, map.floor)) || dead) return; } Audio.sfx('step_stairs'); await fadeTo(1, 10); const [id, f, at] = e.go; await F.warp(id, f, at == 'end' ? getMap(id, f).end : null); await fadeTo(0, 10); F.autosave(); return; } }
      if (hazAt(G.x, G.y)) hurt(HAZ[map.hazard], HAZCOL[map.hazard]);
      if (map.zone) encounter(map.zone, map.rate || 1);
    }
    if (G.steps % 4 == 0) hurt(.02, HAZCOL.marsh, c => c.st.poison);
  }
  // A step on a hazard tile takes this share of max HP from each member. Poison takes 2% on each fourth step. The last HP stays.
  const HAZ = { volcano: .04, marsh: .02, ice: .02 }, HAZCOL = { volcano: '#e8501c', marsh: '#7ac040', ice: '#bfe8ff' }, hazAt = (x, y) => !isW() && map.dun && HAZ[map.hazard] && map.base[y * map.w + x] == 6;
  let hurtT = 0, hurtC, lastHurt = 0, pending = null, lastFoes = null;
  function hurt(share, col, who = () => 1) { const l = G.party.filter(c => c.hp > 1 && who(c)); if (!l.length) return; l.forEach(c => c.hp = Math.max(1, c.hp - Math.ceil(maxHp(c) * share))); hurtT = 8; hurtC = col; if (tick - lastHurt > 30) { Audio.sfx('poison'); lastHurt = tick; } }
  function encounter(z, rate) { if (window.__noenc) return; if (G.repel > 0) { G.repel--; rate *= .3; } danger += rate; if (danger < limit) return; danger = 0; limit = 18 + rnd(24); if (z == 'ocean' && !G.flags.skystone) z = 'sea2'; const t = ZONES[z]; do { let r = Math.random() * t.reduce((s, e) => s + e[0], 0); pending = t.find(e => (r -= e[0]) < 0)[1]; } while (pending == lastFoes && t.length > 1); lastFoes = pending; } // Never the same group twice in a row.
  async function interact() {
    if (isW()) {
      if (G.mode == 'air') { const q = [[0, 0], ...(siteAt[idx(G.x, G.y)] ? [[0, 1], [0, 2], [1, 0], [-1, 0], [2, 0], [-1, 1], [1, -1], [0, -1]] : [])].map(([a, b]) => idx(G.x + a, G.y + b)).find(i => landable(world[i]) && !siteAt[i]); if (q != null) { G.x = q % W; G.y = Math.floor(q / W); for (; lift > 0; lift -= .05) await frame(); lift = 0; G.mode = 'walk'; G.air = { x: G.x, y: G.y }; music(); } else { Audio.sfx('error'); showBanner(siteAt[idx(G.x, G.y)] == 'sunken' ? 'Only a ship can reach the spire.' : 'The Skylark cannot land here.'); } return; }
      if (G.mode == 'walk' && G.air && G.air.x == G.x && G.air.y == G.y) { G.mode = 'air'; Audio.sfx('wind'); music(); for (; lift < 1; lift += .04) await frame(); lift = 1; } else { const [a, b] = DIRS[G.dir]; if (!G.flags.corvane && Math.abs(near(GATE.x, G.x) - G.x) <= 1 && Math.abs(GATE.y - G.y) <= 1) return say('Gate Guard: Pass is closed till we find the Captain. King\'s orders.'); }
      return;
    }
    const [a, b] = DIRS[G.dir], x = G.x + a, y = G.y + b; let n = npcAt(x, y); if (!n && map.over[y * map.w + x] == 33) n = npcAt(x + a, y + b);
    if (n) { if (n.s != 15) n.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[G.dir]; const t = typeof n.t == 'string' ? n.t : n.t.find(e => cond(G, e[0]))[1]; await say(t, { port: PORTR[n.s] != null && PORTR[n.s] * 48 < IMG.portraits.width ? portrait(PORTR[n.s]) : null }); if (n.shop) { await shop(G, F, n.shop, map.id); music(); } if (n.f) await EVENTS[n.f](F); F.refresh(); return; }
    const c = map.chests.findIndex(c => c.x == x && c.y == y); if (c >= 0) { const k = ck(c), o = map.chests[c]; if (G.chests.has(k)) return; G.chests.add(k); Audio.sfx('chest'); if (o.g) { G.gold += o.g; await toast(`Found ${o.g} gold!`); } else { G.inv[o.it] = Math.min(99, (G.inv[o.it] || 0) + 1); await toast(`Found: ${ITEMS[o.it].n}!`); } return; }
    if (map.altar && map.altar[0] == x && map.altar[1] == y) { Audio.sfx('save'); await fadeTo(.8, 14, '#9fd8ff'); F.heal(); await fadeTo(0, 14, '#9fd8ff'); await EVENTS.watch(F); if (await yesNo('The clock altar heals you. Save?')) await journal(G, F); F.autosave(); return; }
    if (map.drill && y == map.drill[1] && (x == map.drill[0] || x == map.drill[0] + 1)) return say(G.flags.canal ? 'The drill is still warm.' : 'The delver drill. The socket for its mainspring is empty.');
    if (bossAt(x, y)) { await EVENTS.boss(F, map.boss[2]); if (!dead) F.refresh(); return; }
    if (map.ev[x + ',' + y]?.lock) { if (G.flags.key && !G.flags.unlocked) { G.flags.unlocked = 1; Audio.sfx('door'); await say('The Winding Key turns by itself.'); } else if (!G.flags.unlocked) await say('A clock lock. There is no keyhole, just a winding post.'); return; }
    const pull = map.levers?.find(l => l[0] == x && l[1] == y); if (pull) { hand += pull[2]; Audio.sfx('door'); shake.v = 3; showBanner(`The great hand ${pull[2] > 1 ? 'swings half way round' : 'turns'} to ${HOURS[3 - hand % 4]}.`); return; }
    const d = map.gates?.[x + ',' + y]; if (d != null && d != hand % 4) return say(`The door has the mark of ${HOURS[3 - d]}. It's shut.`);
    if (map.dial && map.dial[0] == x && map.dial[1] == y) { if (await yesNo('A brass dial. It points down, to the Observatory door. Turn it?')) await F.leave(); return; }
    const ov = map.over[y * map.w + x]; if (map.town && !map.dun) { const S = { 34: 'Books on clocks, tides and bees. All of them stop at the same page.', 25: 'You drop a pebble. You wait. You are still waiting.', 39: 'The stone reads: "Resting until morning."', 36: 'The tea is still warm. It has been warm for a hundred days.', 35: 'The bed is made.' }[ov]; if (S) return say(S); }
  }
  // Tap to walk: find a path to the tile. It goes round the hazard tiles if there is a way round.
  let route = []; function goTo(t) { const [cx, cy] = cam(), X = Math.floor((cx + t[0]) / 16), Y = Math.floor((cy + t[1]) / 16); if (X == G.x && Y == G.y) return interactSoon = true; const key = (x, y) => x + ',' + y; for (const safe of [1, 0]) { const from = { [key(G.x, G.y)]: null }, q = [[G.x, G.y]]; let hitT = null; for (let i = 0; i < q.length && i < 900; i++) { const [x, y] = q[i]; if (x == X && y == Y) { hitT = [x, y]; break; } for (const d in DIRS) { const a = x + DIRS[d][0], b = y + DIRS[d][1], k = key(a, b); if (k in from) continue; const target = a == X && b == Y; if (!target && (!canGo(a, b) || safe && hazAt(a, b) || (isW() ? siteAt[idx(a, b)] && G.mode == 'walk' : map.ev[k]))) continue; from[k] = [x, y, d]; q.push([a, b]); } } if (!hitT) continue; route = []; let c = hitT; while (from[key(...c)]) { const [x, y, d] = from[key(...c)]; route.unshift(d); c = [x, y]; } return; } }
  let interactSoon = false;
  F.debug = { place, get last() { return lastGood; }, get map() { return map; }, get npcs() { return npcs; }, blocked: (x, y) => map ? blocked(x, y) : !canGo(x, y), siteAt, get busy() { return busy; }, get moving() { return !!mv; }, get defeats() { return defeats; }, get hand() { return hand % 4; }, bossHere, music }; F.quit = () => quit = true;
  const layer = push({ full: 1, draw, update() {
    G.time++; if (banner > 0) banner--; if (hurtT > 0) hurtT--;
    if (busy) return; for (const n of npcs) { if (n.mvg) { const [a, b] = DIRS[n.mvg]; n.px += a; n.py += b; if (Math.abs(n.px) + Math.abs(n.py) >= 16) { n.x += a; n.y += b; n.px = n.py = 0; n.mvg = false; } } else if (n.mv && Math.random() < .008) { const d = Object.keys(DIRS)[rnd(4)], [a, b] = DIRS[d], x = n.x + a, y = n.y + b; n.dir = d; if (roomy(x, y, n) && Math.abs(x - n.hx) < 4 && Math.abs(y - n.hy) < 4 && !blocked(x, y) && !map.ev[x + ',' + y] && !(x == G.x && y == G.y) && !(mv && x == G.x + DIRS[mv][0] && y == G.y + DIRS[mv][1])) { n.mvg = d; n.tx = x; n.ty = y; } } }
  } });
  const run = async f => { busy = true; try { await f(); } finally { busy = false; dead = false; route = []; flush(); } };
  if (G.map == 'world') { place('world', 0, [G.x, G.y, 'down']); if (G.ship && G.ship.x == G.x && G.ship.y == G.y) G.mode = 'ship'; } else { place(G.map, G.floor, [G.x, G.y, 'down']); if (blocked(G.x, G.y)) place(G.map, G.floor); } // A floor can change between versions, so an old save can stand in a wall.
  F.autosave(); music(); await fadeTo(0, 24); showBanner(here());
  if (window.__dev) window.__F = F;
  // Exact steps. The first step from a standstill gathers speed, so that a short press moves one tile. A direction that is tapped during a step is walked after it.
  let roll = 0, first = 0, tapd = null; const wasDown = {};
  while (!quit) {
    await frame(); for (const k in DIRS) { const h = held(k); if (h && !wasDown[k]) tapd = k; wasDown[k] = h; } if (mv) {
      const sp = (isW() ? G.mode == 'air' ? .3 : G.mode == 'ship' ? .2 : held('run') || held('b') ? .19 : .125 : held('run') || held('b') ? .2 : .125) * (first ? .35 + .65 * p : 1); p += sp; legs += sp * 1.6;
      if (p < 1) continue; const t0 = tick; const [a, b] = DIRS[mv]; G.x += a; G.y += b; trail.forEach(t => { t.x = t.tx; t.y = t.ty; }); const was = mv; mv = null; p = 0; await run2(arrive); if (pending && !quit) { const ids = pending; pending = null; const r = Math.random(); await run(() => F.battle(ids, { back: r < .06 ? 1 : r > .9 ? -1 : 0 })); } if (quit) break; roll = tick == t0; if (!roll) tapd = null;
    } else roll = 0;
    for (const k in DIRS) while (hit(k)); const tp = takeTap(); if (tp) goTo(tp); if (interactSoon) { interactSoon = false; await run(interact); continue; }
    if (hit('b')) route = []; if (hit('menu')) { await run(async () => { const o = await mainMenu(G, F); if (o == 'exit') { Audio.sfx('buff'); await F.leave(); } if (o == 'tent') { await F.rest(); await toast(G.party.every(alive) ? 'You slept well.' : 'You slept. The fallen need a church bell or Phoenix Ash.'); if (await yesNo('Save?')) await journal(G, F); F.autosave(); } }); continue; }
    if (hit('a')) { route = []; await run(interact); continue; }
    const kd = anyDir() || tapd; tapd = null; let d = kd; if (d) route = []; else if (route.length) d = route.shift();
    if (d) { G.dir = d; const [a, b] = DIRS[d], x = G.x + a, y = G.y + b; if (canGo(x, y)) { mv = d; first = !roll; let tx = G.x, ty = G.y, td = d; for (const t of trail) { const ox = t.tx, oy = t.ty, od = t.dir; t.tx = tx; t.ty = ty; if (t.x != tx || t.y != ty) t.dir = tx > t.x ? 'right' : tx < t.x ? 'left' : ty > t.y ? 'down' : 'up'; tx = ox; ty = oy; td = od; } } else { if (route.length == 0 && !kd) await run(interact); else if (isW() && !G.flags.corvane && wrap(x) == GATE.x && y == GATE.y) { await run(interact); } legs = 0; } } else legs = 0;
  }
  async function run2(f) { let done = false; const q = f().then(() => done = true); busy = true; await Promise.race([q, frame()]); if (!done) { await q; flush(); route = []; } busy = false; dead = false; }
  Audio.music(null); await fadeTo(1, 10); pop(layer);
}
