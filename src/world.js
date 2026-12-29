// World generation. Everything is deterministic: the maps cost code, not data.
export const W = 128;
export const T = { grass: 0, flower: 1, forest: 2, mount: 3, hills: 4, desert: 5, marsh: 6, snow: 7, pine: 8, sea: 9, river: 11, road: 13, bridgeH: 14, bridgeV: 15, ash: 16, dead: 17, snowmt: 18, volc: 19, rock: 20 };
const COARSE = `
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~sssspp~~~~~~~~~~~~~~~~~~~~
~~~~sssMMMssss~~~~~~^^^^^^^~~~~~
~~~sspMMsMMpss~~~~~^^^...^^~~~~~
~~~ssppMsMppss~~~~~^^.ff..^^~~~~
~~~~ssssssss~~~~~~~^^..h..^^~~~~
~~~~~~sss~~~~~~~~~~~^^^^^^^~~~~~
~~~~~~~~~~~~~~~~~~~~~^^^^^~~~~~~
~~~~~~~~~~~^^^^^^^^^~~~~~~~~~~~~
~~~~~~~~~^^^.fff.^^^^^~~~~~ddd~~
~~ff..~~~^f..ff..^^.f^~~~ddddd~~
~f..f.h~~^.......^^..f^~ddddddd~
~...thh~~^f...hh.^^...^~ddd^^^^^
~.tttth~~^ff..h..gg...^~dd^^dd^^
~.ttt^^~~^^^.....^^...^~dd^^dd^^
~~tt^t^~~~^^^^^^^^^...^~~d^^^^^^
~~.tt^~~~~^f~~~~~~~~..^~~dddd^^~
~~~..~~~~^ff~~~~~~~...f^~~~~~~~~
~~~~~~~~~^mm~~~~~~~~.ff^~~~~~~~~
~~~~~~~~~^mmm~~~~~~~.f^^~~~~~~~~
~~~~~~~~~^mmmm~~~~hh..^~~~~~~~~~
~~~~~~~~~^^mm.hh.hhh^^^~~...f~~~
~~~~~~~~~~^^^^^^^^^^^^~~..vvvvf~
~~~~~~~~~~~~~~~~~~~~~~~..vvaavvf
~~^^^^^~~~~~~~~~~~~~~~~f.vaaavv.
~^^^^^^^~~~~~~~~~~~~~~~ffvvavvv~
~^^.f.^^~~~~~~~~~~~~~~~f..r....~
~^^...^^~~~~~~~~~~~~~~~~..rff~~~
~^^^^^^^~~~~~~~~~~~~~~~~~~r~~~~~
~~^^^^^~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~`.trim().split('\n');
const KEY = { '~': T.sea, '.': T.grass, f: T.forest, '^': T.mount, h: T.hills, d: T.desert, m: T.marsh, s: T.snow, p: T.pine, M: T.snowmt, a: T.ash, t: T.dead, v: T.volc, r: T.river, g: T.grass };

export function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 69069); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, s) {
  const X = Math.floor(x), Y = Math.floor(y), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y);
  const a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// Landmarks: 2x2 tiles, x/y is the upper left. spr: index in the sites sheet.
export const SITES = {
  castle: { x: 53, y: 42, spr: 0, n: 'Castle Vesperhold' }, vesper: { x: 46, y: 47, spr: 1, n: 'Vesper' }, observatory: { x: 56, y: 38, spr: 7, n: 'Old Observatory' },
  saltmere: { x: 80, y: 66, spr: 2, n: 'Saltmere' }, fennick: { x: 45, y: 78, spr: 3, n: 'Fennick' }, mire: { x: 42, y: 74, spr: 8, n: 'Mire Cave' }, delver: { x: 72, y: 84, spr: 4, n: 'Delver Hold' },
  harrowgate: { x: 10, y: 45, spr: 1, n: 'Harrowgate' }, barrow: { x: 13, y: 56, spr: 9, n: 'The Long Barrow' }, lumen: { x: 97, y: 90, spr: 5, n: 'Lumen' }, cinder: { x: 108, y: 94, spr: 10, n: 'Mount Cinder' },
  frosthollow: { x: 21, y: 20, spr: 6, n: 'Frosthollow' }, frostfang: { x: 33, y: 14, spr: 11, n: 'Frostfang' }, ruin: { x: 112, y: 42, spr: 15, n: 'Skyport Ruin' }, trial: { x: 92, y: 14, spr: 12, n: 'Citadel of Trials' },
  cloudrest: { x: 15, y: 106, spr: 1, n: 'Cloudrest' }, sunken: { x: 62, y: 108, spr: 13, n: 'Sunken Temple' }, tower: { x: 113, y: 54, spr: 14, n: 'The Clock Tower' },
};
export const GATE = { x: 69, y: 54 }, CANAL = { x: 62, y0: 89, y1: 90 };
export const wrap = v => (v + W) % W;
export const idx = (x, y) => wrap(y) * W + wrap(x);
const landT = t => t != T.sea && t != T.sea + 1;

export function makeWorld() {
  const m = new Uint8Array(W * W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const dx = (noise(x / 5, y / 5, 1) - .5) * 4.4 + (noise(x / 2.2, y / 2.2, 3) - .5) * 1.6, dy = (noise(x / 5, y / 5, 2) - .5) * 4.4 + (noise(x / 2.2, y / 2.2, 4) - .5) * 1.6;
    const c = COARSE[Math.max(0, Math.min(31, Math.floor((y + dy) / 4)))][Math.max(0, Math.min(31, Math.floor((x + dx) / 4)))];
    let t = KEY[c]; const n = noise(x / 2.5, y / 2.5, 9);
    if (t == T.grass) t = n > .74 ? T.forest : n < .16 ? T.flower : t;
    else if (t == T.forest && n < .22) t = T.grass;
    else if (t == T.snow && n > .76) t = T.pine;
    else if (t == T.dead && n < .4) t = T.ash;
    else if (t == T.hills && n < .3) t = T.grass;
    m[y * W + x] = t;
  }
  const set = (x, y, t) => m[idx(x, y)] = t, box = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, t); };
  // The eastern pass: one tile wide.
  box(67, 49, 72, 59, T.mount); box(64, 53, 77, 55, T.grass); box(68, 53, 71, 53, T.mount); box(68, 55, 71, 55, T.mount);
  // The canal from the inner sea to the ocean.
  box(CANAL.x, 80, CANAL.x, 96, T.sea); for (let y = 82; y < 92; y++) for (const x of [CANAL.x - 1, CANAL.x + 1]) if (!landT(m[idx(x, y)])) set(x, y, y < 88 ? T.hills : T.mount);
  box(CANAL.x - 1, 87, CANAL.x - 1, 93, T.mount); box(CANAL.x + 1, 87, CANAL.x + 1, 93, T.mount);
  box(CANAL.x, CANAL.y0, CANAL.x, CANAL.y1, T.rock);
  // The river to Mount Cinder, and the crater floor.
  for (let y = 101; y < 116; y++) for (let x = 104; x < 107; x++) if (m[idx(x, y)] != T.sea || y < 112) set(x, y, T.river);
  box(105, 97, 109, 100, T.ash);
  // Seal the crater rim: only the river leads in.
  for (let y = 84; y < 116; y++) for (let x = 94; x < W; x++) { const t = m[idx(x, y)]; if (t != T.ash && t != T.river && t != T.volc) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (m[idx(x + a, y + c)] == T.ash) { m[idx(x, y)] = T.volc; break; } }
  // A clear apron around each landmark.
  const ground = { barrow: T.ash, harrowgate: T.grass, cinder: T.ash, frosthollow: T.snow, frostfang: T.snow, ruin: T.desert, tower: T.desert, mire: T.marsh };
  for (const k in SITES) {
    const s = SITES[k]; if (k == 'sunken') { box(s.x - 2, s.y - 2, s.x + 3, s.y + 3, T.sea); continue; }
    box(s.x - 1, s.y + (k == 'frostfang' || k == 'cinder' ? 0 : -1), s.x + 2, s.y + 2, ground[k] ?? T.grass);
  }
  box(33, 15, 34, 21, T.snow);
  // Roads join the early sites, so that a new player always sees where to go.
  const road = pts => { for (let i = 1; i < pts.length; i++) { let [x, y] = pts[i - 1]; const [X, Y] = pts[i]; while (x != X || y != Y) { set(x, y, m[idx(x, y)] == T.sea ? T.bridgeH : T.road); if (x != X) x += Math.sign(X - x); else y += Math.sign(Y - y); } set(X, Y, T.road); } };
  road([[53, 44], [47, 49]]); road([[53, 44], [58, 44], [58, 40]]); road([[53, 44], [64, 44], [64, 54], [78, 54], [78, 65], [81, 65]]); road([[81, 68], [82, 68], [82, 86], [73, 86]]);
  return m;
}
// Which vehicle can cross a tile: walk, ship, boat, air (landing)
export const walkable = t => !(t == T.mount || t == T.sea || t == T.sea + 1 || t == T.river || t == T.river + 1 || t == T.snowmt || t == T.volc || t == T.rock);
export const landable = t => [T.grass, T.flower, T.desert, T.snow, T.ash, T.road, T.hills].includes(t);
const FOREST = [T.forest, T.pine, T.dead];
export const backdropFor = t => t == T.desert ? 'desert' : t == T.marsh ? 'marsh' : t == T.sea || t == T.sea + 1 || t == T.river ? 'sea' : t == T.snow || t == T.pine ? 'snow' : t == T.forest || t == T.dead ? 'forest' : t == T.ash ? 'volcano' : 'plains';
export const isForest = t => FOREST.includes(t);
export function zoneFor(x, y, t) {
  if (t == T.sea || t == T.sea + 1) return x > 40 && x < 92 && y > 58 && y < 90 ? 'sea' : 'ocean';
  if (y < 30 && x < 60) return 'snow'; if (y < 32) return 'high';
  if (x < 32 && y > 94) return 'high'; if (x < 36) return 'west';
  if (x > 94 && y < 68) return 'desert'; if (x > 90 && y > 76) return 'south';
  if (y < 60 && x < 70) return 'start'; if (x > 68 && y < 80) return 'east';
  return 'inland';
}

// ---- Dungeons ----
// True if an object on tile i closes no way: with i shut, each pair of open tiles next to it is at most 6 steps apart.
export function around(open, i, w) {
  const nb = [1, -1, w, -w].map(o => i + o).filter(open);
  return nb.every(a => { const d = new Map([[a, 0]]), q = [a]; for (const c of q) if (d.get(c) < 6) for (const o of [1, -1, w, -w]) { const n = c + o; if (n != i && !d.has(n) && open(n)) { d.set(n, d.get(c) + 1); q.push(n); } } return nb.every(n => d.has(n)); });
}
// Tile codes: 0 floor, 1-2 floor variants, 3 wall top, 4 wall face, 5 wall face decorated, 6 hazard, 8 pillar, 9 decor, 10 stairs down, 11 stairs up
export function makeFloor(seed, { size = 36, rooms = 9, style = 'rooms', hazard = 0, chests = 3, boss = false, first = false } = {}) {
  for (let att = 0; ; att++) {
    const R = mulberry(seed * 7919 + att * 104729), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), w = size, h = size;
    const b = new Uint8Array(w * h).fill(3), at = (x, y) => b[y * w + x], put = (x, y, v) => { if (x > 1 && y > 2 && x < w - 2 && y < h - 2) b[y * w + x] = v; };
    const rs = [], G = rooms > 9 ? 4 : 3, cw = Math.floor((w - 4) / G), cells = [];
    for (let i = 0; i < G * G; i++) cells.push(i);
    while (cells.length > rooms) cells.splice(ri(0, cells.length - 1), 1);
    for (const c of cells) {
      const rw = ri(4, cw - 3), rh = ri(4, cw - 4), x = 2 + (c % G) * cw + ri(0, cw - rw - 2), y = 4 + Math.floor(c / G) * cw + ri(0, cw - rh - 3);
      const r = { x, y, w: rw, h: rh, cx: x + (rw >> 1), cy: y + (rh >> 1), c, n: [] }; rs.push(r);
      for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) {
        if (style == 'cave') { const dx = (i + .5 - x - rw / 2) / (rw / 2), dy = (j + .5 - y - rh / 2) / (rh / 2); if (dx * dx + dy * dy > .8 + noise(i / 2, j / 2, seed) * .7) continue; }
        put(i, j, 0);
      }
    }
    // Join rooms with a spanning tree plus a few loops.
    const dig = (p, q) => {
      let x = p.cx, y = p.cy; const wide = style == 'cave' ? 2 : 1; let hor = R() < .5;
      const step = () => { for (let k = 0; k < wide; k++) { put(x + k, y, at(x + k, y) == 3 ? 0 : at(x + k, y)); if (wide > 1) put(x, y + k, at(x, y + k) == 3 ? 0 : at(x, y + k)); } };
      while (x != q.cx || y != q.cy) { if (x == q.cx) hor = false; else if (y == q.cy) hor = true; else if (style == 'cave' && R() < .25) hor = !hor; if (hor) x += Math.sign(q.cx - x); else y += Math.sign(q.cy - y); step(); }
      p.n.push(q); q.n.push(p);
    };
    const inT = [rs[0]], out = rs.slice(1);
    while (out.length) { let best = null; for (const p of inT) for (const q of out) { const d = Math.abs(p.cx - q.cx) + Math.abs(p.cy - q.cy) + R() * 9; if (!best || d < best[0]) best = [d, p, q]; } dig(best[1], best[2]); inT.push(best[2]); out.splice(out.indexOf(best[2]), 1); }
    for (let i = 0; i < 2; i++) { const p = rs[ri(0, rs.length - 1)], q = rs.filter(o => o != p && !p.n.includes(o)).sort((a, c) => Math.abs(a.cx - p.cx) + Math.abs(a.cy - p.cy) - Math.abs(c.cx - p.cx) - Math.abs(c.cy - p.cy))[0]; if (q) dig(p, q); }
    // One-tile-thick walls look wrong without room for a wall face: open them.
    for (let y = 3; y < h - 3; y++) for (let x = 2; x < w - 2; x++) if (at(x, y) == 3 && at(x, y + 1) < 3 && at(x, y - 1) < 3) b[y * w + x] = 0;
    const bfs = (sx, sy, blocked) => { const d = new Int16Array(w * h).fill(-1), q = [sy * w + sx]; d[q[0]] = 0; for (let i = 0; i < q.length; i++) for (const o of [1, -1, w, -w]) { const n = q[i] + o; if (d[n] < 0 && b[n] < 3 && !blocked?.has(n)) { d[n] = d[q[i]] + 1; q.push(n); } } return d; };
    // The way in goes far from the way out.
    const start = rs.reduce((a, r) => r.cy > a.cy || r.cy == a.cy && r.cx < a.cx ? r : a), d0 = bfs(start.cx, start.cy);
    const end = rs.reduce((a, r) => d0[r.cy * w + r.cx] > d0[a.cy * w + a.cx] ? r : a);
    if (d0[end.cy * w + end.cx] < size * .8) continue;
    const used = new Set([start.cy * w + start.cx, end.cy * w + end.cx]), snug = i => around(n => b[n] < 3 && !block.has(n) && !used.has(n), i, w);
    if (boss) for (let j = end.cy - 2; j <= end.cy + 2; j++) for (let i = end.cx - 2; i <= end.cx + 2; i++) put(i, j, 0);
    const near = (x, y) => Math.abs(x - start.cx) + Math.abs(y - start.cy) < 3 || Math.abs(x - end.cx) + Math.abs(y - end.cy) < 4;
    // Chests: dead-end rooms first, against the upper wall.
    const spots = [], block = new Set(), others = rs.filter(r => r != start && r != end).sort((a, c) => a.n.length - c.n.length || d0[c.cy * w + c.cx] - d0[a.cy * w + a.cx]);
    for (let k = 0; spots.length < chests && k < 90; k++) { const r = others[k % others.length], x = ri(r.x, r.x + r.w - 1), y = k < 45 ? r.y : ri(r.y, r.y + r.h - 1), i = y * w + x; if (at(x, y) || used.has(i) || near(x, y)) continue; block.add(i); const d = bfs(start.cx, start.cy, block); if (rs.some(o => d[o.cy * w + o.cx] < 0) || spots.some(([a, c]) => d[(c + 1) * w + a] < 0) || d[i + w] < 0 || !snug(i)) { block.delete(i); continue; } used.add(i); spots.push([x, y]); }
    if (spots.length < chests) continue;
    // Stairs must never sit on the only way through.
    { const cut = new Set([...block, start.cy * w + start.cx, end.cy * w + end.cx]), s0 = [1, -1, w, -w].map(o => start.cy * w + start.cx + o).find(n => b[n] < 3 && !cut.has(n)); if (s0 == null) continue; const d = bfs(s0 % w, Math.floor(s0 / w), cut); if (b.some((v, n) => v < 3 && !cut.has(n) && d[n] < 0)) continue; }
    // Pillars, pits and decor never cut the floor, and never close a corridor.
    const solid = new Map(), s1 = [1, -1, w, -w].map(o => start.cy * w + start.cx + o).find(n => b[n] < 3 && !block.has(n)); block.add(start.cy * w + start.cx); block.add(end.cy * w + end.cx);
    const pits = new Set(), joined = () => { const d = bfs(s1 % w, Math.floor(s1 / w), block); return !b.some((v, n) => v < 3 && !block.has(n) && d[n] < 0); };
    if (hazard == 2) for (let i = 0; i < b.length; i++) { const x = i % w, y = Math.floor(i / w); if (b[i] || block.has(i) || i == s1 || near(x, y) || spots.some(([a, c]) => Math.abs(a - x) + Math.abs(c - y) < 2) || noise(x / 2.6, y / 2.6, seed + 5) < .6) continue; block.add(i); if (snug(i) && joined()) pits.add(i); else block.delete(i); }
    for (let k = 0; k < rooms * 5; k++) { const r = rs[ri(0, rs.length - 1)], x = ri(r.x, r.x + r.w - 1), y = ri(r.y, r.y + r.h - 1), i = y * w + x; if (at(x, y) || used.has(i) || block.has(i) || near(x, y) || block.has(i + w) || block.has(i - w) || spots.some(([a, c]) => Math.abs(a - x) + Math.abs(c - y) < 2)) continue; if (i == s1) continue; block.add(i); const d = bfs(s1 % w, Math.floor(s1 / w), block); let ok = snug(i); for (let n = 0; n < b.length; n++) if (b[n] < 3 && !block.has(n) && d[n] < 0) { ok = false; break; } if (!ok) { block.delete(i); continue; } solid.set(i, k % 3 ? 8 : 9); }
    for (let i = w; i < b.length; i++) if (!b[i] && !used.has(i)) { const n = noise((i % w) / 3, Math.floor(i / w) / 3, seed + 5); b[i] = pits.has(i) ? 7 : hazard == 1 && n > .76 && !near(i % w, Math.floor(i / w)) ? 6 : R() < .1 ? 1 : R() < .06 ? 2 : 0; }
    for (let y = 1; y < h - 1; y++) for (let x = 0; x < w; x++) if (at(x, y) == 3 && [0, 1, 2, 6, 7].includes(at(x, y + 1))) b[y * w + x] = R() < .13 ? 5 : 4;
    return { w, h, b, solid, start: [start.cx, start.cy], end: [end.cx, end.cy], chests: spots, rooms: rs };
  }
}
