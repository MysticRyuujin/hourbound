// Towns, the castle and dungeons, built from short descriptions.
import { makeFloor, around, SITES, mulberry } from './world.js';
import { NPCS } from './story.js';

// Town sheet indexes
const Z = { grass: 0, path: 1, flower: 2, tree: 3, bush: 4, water: 5, fence: 7, stone: 8, red: 9, blue: 12, wall: 15, win: 16, door: 17, well: 25, lamp: 26, barrel: 27, crate: 28, wood: 29, stonef: 30, carpet: 31, iwall: 32, counter: 33, shelf: 34, bed: 35, table: 36, throne: 37, banner: 38, grave: 39, dock: 40, snow: 41 };
const SIGN = { weapon: 18, armour: 19, item: 20, white: 21, black: 22, inn: 23, church: 24 };
const SOLID = new Set([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 32, 33, 34, 35, 36, 37, 38, 39]);
const blank = (w, h, fill) => ({ w, h, base: new Int8Array(w * h).fill(fill), over: new Int8Array(w * h).fill(-1), solid: new Uint8Array(w * h), ev: {}, chests: [], npcs: [] });

// b: [kind, x, y, width, roof]. Kinds without a sign are homes.
const TOWNS = {
  vesper: { w: 30, h: 26, b: [['inn', 4, 4, 5, 'red'], ['weapon', 12, 3, 5, 'blue'], ['armour', 20, 4, 5, 'blue'], ['item', 3, 12, 5, 'red'], ['white', 21, 11, 5, 'red'], ['black', 21, 17, 5, 'blue'], ['church', 4, 18, 5, 'blue']], o: [[14, 12, 'well'], [11, 9, 'lamp'], [18, 9, 'lamp'], [11, 16, 'lamp'], [18, 16, 'lamp']], music: 'town' },
  saltmere: { w: 32, h: 26, b: [['weapon', 13, 3, 5, 'blue'], ['armour', 21, 3, 5, 'blue'], ['inn', 24, 10, 5, 'red'], ['item', 18, 10, 5, 'red'], ['white', 23, 17, 5, 'red'], ['black', 17, 17, 5, 'blue'], ['church', 12, 14, 0, 'red']], o: [[20, 9, 'barrel'], [19, 15, 'lamp'], [21, 15, 'crate'], [10, 8, 'crate'], [10, 9, 'barrel'], [10, 17, 'crate']], sea: 8, dock: [[4, 12], [4, 16]], music: 'town' },
  fennick: { w: 28, h: 24, hue: [30, .7, .82], b: [['item', 4, 4, 5, 'red'], ['weapon', 12, 3, 5, 'red'], ['inn', 19, 5, 5, 'red'], ['armour', 4, 12, 5, 'red'], ['white', 18, 12, 5, 'red'], ['black', 15, 16, 5, 'red'], ['church', 19, 17, 0, 'red']], o: [[13, 10, 'well'], [10, 9, 'barrel']], ponds: [[24, 9, 2, 3], [2, 9, 2, 2], [6, 18, 3, 2], [19, 19, 4, 2]], music: 'town' },
  harrowgate: { w: 30, h: 24, hue: [330, .6, .85], b: [['inn', 4, 4, 5, 'blue'], ['armour', 12, 3, 5, 'blue'], ['weapon', 20, 4, 5, 'blue'], ['item', 4, 11, 5, 'red'], ['white', 21, 11, 5, 'red'], ['black', 4, 17, 5, 'blue'], ['church', 20, 17, 5, 'red']], o: [[14, 11, 'well'], [12, 18, 'grave'], [14, 18, 'grave'], [16, 18, 'grave'], [12, 15, 'grave'], [16, 15, 'grave'], [11, 9, 'lamp'], [18, 9, 'lamp']], music: 'town' },
  lumen: { w: 32, h: 24, stone: 1, b: [['weapon', 4, 4, 5, 'blue'], ['armour', 11, 3, 5, 'blue'], ['item', 18, 3, 5, 'red'], ['inn', 24, 4, 5, 'red'], ['white', 4, 12, 5, 'blue'], ['black', 24, 12, 5, 'blue'], ['church', 4, 18, 5, 'blue']], o: [[15, 11, 'well'], [12, 9, 'lamp'], [19, 9, 'lamp'], [12, 15, 'lamp'], [19, 15, 'lamp']], music: 'castle' },
  frosthollow: { w: 28, h: 24, ground: 'snow', b: [['inn', 4, 4, 5, 'blue'], ['weapon', 12, 3, 5, 'blue'], ['armour', 19, 4, 5, 'blue'], ['item', 4, 12, 5, 'blue'], ['white', 19, 11, 5, 'blue'], ['black', 19, 17, 5, 'blue'], ['church', 4, 18, 0, 'blue']], o: [[13, 11, 'well'], [10, 9, 'lamp'], [17, 9, 'lamp'], [6, 18, 'crate']], music: 'town' },
  cloudrest: { w: 30, h: 24, b: [['weapon', 4, 4, 5, 'blue'], ['armour', 12, 3, 5, 'blue'], ['item', 20, 4, 5, 'red'], ['inn', 4, 11, 5, 'red'], ['white', 20, 11, 5, 'red'], ['black', 20, 17, 5, 'blue'], ['church', 4, 17, 5, 'red']], o: [[14, 11, 'well'], [11, 9, 'lamp'], [18, 9, 'lamp']], music: 'airship' },
};
function town(id) {
  const t = TOWNS[id], G = Z[t.ground || 'grass'], m = blank(t.w, t.h, G), { w, h } = m, R = mulberry(id.length * 977 + w), I = (x, y) => y * w + x;
  const mid = w >> 1, plaza = 12, path = (x, y) => { const i = I(x, y); if (m.over[i] < 0 && m.base[i] != Z.water) m.base[i] = Z.path; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x > w - 3 || y > h - 3) m.over[I(x, y)] = t.stone ? Z.stone : Z.tree;
  if (t.sea) for (let y = 0; y < h; y++) for (let x = 0; x < t.sea; x++) { m.over[I(x, y)] = -1; m.base[I(x, y)] = Z.water; }
  for (const [x, y, a, b] of t.ponds || []) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) m.base[I(x + i, y + j)] = Z.water;
  const doors = [];
  for (const [k, x, y, bw, roof] of t.b) {
    if (!bw) continue; const r = Z[roof];
    for (let i = 0; i < bw; i++) { const c = i ? i == bw - 1 ? 2 : 1 : 0; m.over[I(x + i, y)] = m.over[I(x + i, y + 1)] = r + c; m.over[I(x + i, y + 2)] = i == 1 ? SIGN[k] : i == 2 ? Z.door : i == 3 ? Z.win : Z.wall; }
    doors.push([x + 2, y + 2]); m.ev[(x + 2) + ',' + (y + 2)] = { shop: k, town: id };
  }
  for (let y = plaza - 2; y <= plaza + 2; y++) for (let x = mid - 3; x <= mid + 2; x++) path(x, y);
  for (let y = plaza; y < h; y++) for (const x of [mid - 1, mid]) { m.over[I(x, y)] = -1; path(x, y); }
  for (const [x, y] of doors) { path(x, y + 1); let X = x; const Y = y + 1; while (X != mid) { X += Math.sign(mid - X); path(X, Y); } for (let q = Y; q != plaza; q += Math.sign(plaza - q)) { path(mid, q); path(mid - 1, q); } }
  for (const [x, y] of t.dock || []) for (let i = x; i < t.sea + 5; i++) m.base[I(i, y)] = i < t.sea + 1 ? Z.dock : m.over[I(i, y)] < 0 ? Z.path : m.base[I(i, y)];
  for (const [x, y, k] of t.o) m.over[I(x, y)] = Z[k];
  for (let k = 0; k < 70; k++) { const x = 3 + Math.floor(R() * (w - 6)), y = 3 + Math.floor(R() * (h - 6)), i = I(x, y); if (m.over[i] < 0 && m.base[i] == G && m.over[i - w] != Z.door) { if (k % 3 && G == Z.grass) m.base[i] = Z.flower; else if (!doors.some(d => Math.abs(d[0] - x) < 2 && Math.abs(d[1] - y) < 3)) m.over[i] = k % 2 ? Z.tree : G == Z.snow ? Z.tree : Z.bush; } }
  for (let i = 0; i < w * h; i++) m.solid[i] = m.over[i] >= 0 && SOLID.has(m.over[i]) || m.base[i] == Z.water ? 1 : 0;
  Object.assign(m, { id, name: SITES[id].n, start: [mid, h - 1, 'up'], exit: 'world', music: t.music, hue: t.hue, sheet: 'town', town: 1 });
  for (const x of [mid - 1, mid]) m.ev[x + ',' + (h - 1)] = { leave: 1 };
  return m;
}
// Hand-drawn interiors. # stone wall, = interior wall, . stone floor, , wood floor, c carpet, T throne, b bed, s shelf, t table, B banner, P pillar-lamp, g grass, f flowers, ~ water, L clock lock door, R roots (tree), C chest, > stairs
const CASTLE = `
################################
#======#==B====TT====B==#======#
#ssss,,#..P..........P..#,,b,,,#
#,,,,,,#......cccc......#,,,,,,#
#,t,,,,#..P...cccc...P..#,,,,t,#
#,,,,,,#......cccc......#,,,,,,#
####,###..P...cccc...P..###,####
#===,==#......cccc......#==,===#
#......####=##cccc##=####......#
#......====.==cccc==.====......#
#.............cccc.............#
#..P......P...cccc...P......P..#
#.............cccc.............#
####L#####....cccc....##########
#===L=====#...cccc...#=========#
#.......C.#..P....P..#s,,,,,,b,#
#.C...C...#..........#,,,,,,,,,#
#...C...C.#..........,,,,t,,,,,#
###########..........###########
##gfg~~~g#############g~~~gfg##
#gggg~~~gggggg....ggggg~~~gggg#
#gRggggggRggff....ffggRggggRgg#
#gggggggggggg......gggggggggggg#
##############....##############`.trim().split('\n').map(r => r.padEnd(32, '#'));
function castle() {
  const w = 32, h = CASTLE.length, m = blank(w, h, Z.stonef);
  const M = { '#': [Z.stonef, Z.stone], '=': [Z.stonef, Z.iwall], ',': [Z.wood], c: [Z.carpet], T: [Z.stonef, Z.throne], b: [Z.wood, Z.bed], s: [Z.wood, Z.shelf], t: [Z.wood, Z.table], B: [Z.stonef, Z.banner], P: [Z.stonef, Z.lamp], g: [Z.grass], f: [Z.flower], '~': [Z.water], R: [Z.grass, Z.tree] };
  let k = 0; const loot = [3, 213, 124, 122, 2500];
  CASTLE.forEach((r, y) => [...r].forEach((c, x) => {
    const i = y * w + x, q = M[c] || [Z.stonef]; m.base[i] = q[0]; m.over[i] = q[1] ?? -1;
    if (c == '#' && CASTLE[y + 1]?.[x] && !'#='.includes(CASTLE[y + 1][x]) && y < 18) m.over[i] = Z.iwall;
    m.solid[i] = m.over[i] >= 0 && SOLID.has(m.over[i]) || c == '~' ? 1 : 0;
    if (c == 'C') { const l = loot[k++]; m.chests.push({ x, y, it: l > 999 ? 0 : l, g: l > 999 ? l : 0 }); }
    if (c == 'L') m.ev[x + ',' + y] = { lock: 1 };
  }));
  // The gatehouse: throne hall to courtyard.
  for (const x of [14, 15, 16, 17]) for (const y of [18, 19]) { m.over[y * w + x] = -1; m.base[y * w + x] = Z.carpet; m.solid[y * w + x] = 0; }
  Object.assign(m, { id: 'castle', name: 'Castle Vesperhold', start: [15, h - 1, 'up'], exit: 'world', music: 'castle', sheet: 'town', town: 1 });
  for (const x of [14, 15, 16, 17]) m.ev[x + ',' + (h - 1)] = { leave: 1 };
  return m;
}
// Dungeons: theme sheet, colour shift, and floors [seed, size, rooms, style, zone, loot]
const D = (site, theme, music, backdrop, floors, x) => ({ site, theme, music, backdrop, floors, ...x });
// The dungeon light adds darkness, so dark tile sets are lifted here.
const LIGHT = { crypt: 2.1, marsh: 2.3, orrery: 2.3, volcano: 1.7, sunken: 1.35, cave: 1.35, ice: 1.15 };
export const LAMP = ['#ffb347', '#5ce1ff', '#ff6ad5', '#8dff6a'];
export const DUNGEONS = {
  observatory: D('observatory', 'castle', 'dungeon', 'castle', [[3, 30, 7, 'rooms', 'obs1', [1, 5, 300]], [11, 32, 8, 'rooms', 'obs2', [105, 6, 1, 'g250']]], { boss: 'corvane' }),
  mire: D('mire', 'marsh', 'dungeon', 'marsh', [[21, 34, 8, 'cave', 'mire1', [2, 'g500', 5, 353]], [24, 36, 9, 'cave', 'mire2', [113, 4, 'g800', 6]]], { boss: 'bogmaw', hazard: 1 }),
  delver: D('delver', 'cave', 'dungeon', 'cave', [[33, 30, 6, 'cave', null, ['g400', 2]]], { town: 1, hue: [20, 1.3, 1.25] }),
  barrow: D('barrow', 'crypt', 'crypt', 'crypt', [[41, 36, 9, 'rooms', 'barrow1', [2, 'g900', 117, 5]], [44, 38, 9, 'rooms', 'barrow2', [403, 4, 'g1500', 6]], [47, 32, 7, 'rooms', 'barrow2', [2, 119]]], { boss: 'mourne' }),
  cinder: D('cinder', 'volcano', 'volcano', 'volcano', [[51, 36, 8, 'cave', 'cinder1', [2, 'g1500', 303]], [53, 38, 9, 'cave', 'cinder1', [126, 4, 'g2500', 6]], [57, 34, 7, 'cave', 'cinder2', [2, 3, 211]]], { boss: 'solgarr', hazard: 1 }),
  frostfang: D('frostfang', 'ice', 'ice', 'ice', [[61, 36, 9, 'cave', 'frost', [2, 'g3000', 212, 4]], [64, 36, 8, 'cave', 'frost', [404, 3, 'g3500']]], { boss: 'rimewarden', hazard: 1 }),
  trial: D('trial', 'castle', 'dungeon', 'castle', [[71, 36, 9, 'rooms', 'trial', [2, 'g5000', 405, 6]], [74, 36, 9, 'rooms', 'trial', [406, 3, 'g5000']]], { boss: 'hourwyrm', hue: [230, 1.3, 1] }),
  sunken: D('sunken', 'sunken', 'sunken', 'sunken', [[81, 38, 9, 'rooms', 'sunken1', [2, 'g5000', 215, 4]], [83, 38, 10, 'cave', 'sunken1', [216, 3, 'g5000', 6]], [87, 34, 7, 'rooms', 'sunken2', [217, 2]]], { boss: 'thalassa', hazard: 2 }),
  tower: D('tower', 'orrery', 'orrery', 'orrery', [[91, 38, 9, 'rooms', 'tower1', [2, 'g6000', 135, 4]], [93, 38, 10, 'rooms', 'tower1', [131, 3, 'g6000', 134]], [97, 36, 9, 'rooms', 'tower2', [407, 304, 6]]], { boss: 'nyxathor', hazard: 2 }),
  void: D('observatory', 'orrery', 'crypt', 'void', [[101, 38, 9, 'rooms', 'void1', [4, 137, 218]], [103, 38, 9, 'cave', 'void1', [140, 219, 6]], [107, 38, 10, 'rooms', 'void2', [138, 220, 3]], [109, 38, 9, 'cave', 'void2', [139, 3, 4]], [113, 28, 6, 'rooms', null, []]], { boss: 'odile', hue: [15, 1.5, 2.3], hazard: 2, name: 'The Thirteenth Hour' }),
};
// Floors drawn by hand, below two rows of wall. # wall, . floor, ~ pit, P pillar, D ornament, < way back, > way on, 0-9 chests in loot order, L lever of a quarter turn, M lever of a half turn, T dial, O centre of the great clock.
// a to d are doors that open when the great hand points at Midnight, Dawn, Noon or Dusk.
const DRAWN = {
  tower1: `
##........3#........####..0..
##.........#...>....c........
##.........#.M......####.....
##.........#........
###d##############a
###.##############.
##...M................
##....................
##....P.........P.....
##....................
##....................
##.........O..........
##....................
##....................
##....P.........P.....
##..................2.
##....................
###########b#########.
###########.#########.
######...L.......####..1..
######...........c........
######...........####.....
######...........
######.....<.....`,
  void4: `
#####~~~~~~~~~~~~~~~~~
#####~~~~~~~~~~~~~~~~~
#####~~~~~~.....~~~~~~
#####~~~~~.......~~~~~
#####~~~~.........~~~~
#####~~~~.........~~~~
#####~~~~....>....~~~~
#####~~~~.........~~~~
#####~~~~.........~~~~
#####~~~~~.......~~~~~
#####~~~~~~.....~~~~~~
#####~~~~~~~...~~~~~~~
#####~~~~~~~...~~~~~~~
############...
############...
########...D...D...
########.P.......P.
########...........
########...........
########.P..T....P.
########.....<.....`,
};
function drawn(art, size) {
  const rows = ['', '', ...art.slice(1).split('\n')], w = size, h = size, b = new Uint8Array(w * h).fill(3), o = { w, h, b, solid: new Map(), chests: [], levers: [], gates: {} };
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    const i = y * w + x; b[i] = c == '#' ? 3 : c == '~' ? 7 : (x * 7 + y * 13) % 9 ? 0 : 1 + (x + y) % 2;
    if (c == 'P' || c == 'D') o.solid.set(i, c == 'P' ? 8 : 9); if (c == '<') o.start = [x, y]; if (c == '>') o.end = [x, y]; if (c == 'O') o.clock = [x, y]; if (c == 'T') o.dial = [x, y]; if (c == 'L' || c == 'M') o.levers.push([x, y, c == 'L' ? 1 : 2]);
    if (c >= '0' && c <= '9') o.chests[c] = [x, y]; if (c >= 'a' && c <= 'd') o.gates[x + ',' + y] = 'abcd'.indexOf(c);
  }));
  for (let i = 0; i < b.length - w; i++) if (b[i] == 3 && [0, 1, 2, 7].includes(b[i + w])) b[i] = i % 7 ? 4 : 5;
  return o;
}
// True if the floor stays in one piece when (X, Y) is blocked. Stairs count as blocked, too.
function whole(m, X, Y) {
  const wall = i => m.solid[i] || i == Y * m.w + X || m.ev[i % m.w + ',' + Math.floor(i / m.w)], cells = [...m.solid.keys()].filter(i => !wall(i)), seen = new Set([cells[0]]), q = [cells[0]];
  while (q.length) { const i = q.pop(); for (const n of [i + 1, i - 1, i + m.w, i - m.w]) if (!wall(n) && !seen.has(n)) { seen.add(n); q.push(n); } }
  return seen.size == cells.length;
}
function dungeon(id, f) {
  const d = DUNGEONS[id], [seed, size, rooms, style, zone, loot] = d.floors[f], last = f == d.floors.length - 1, art = DRAWN[id + f], fl = art ? drawn(art, size) : makeFloor(seed, { size, rooms, style, hazard: d.hazard, chests: loot.length, boss: last }), { w, h } = fl;
  const m = blank(w, h, 0);
  for (let i = 0; i < w * h; i++) { const b = fl.b[i]; m.base[i] = b == 7 ? 6 : b; m.solid[i] = b >= 3 && b != 6 ? 1 : 0; if (fl.solid.has(i)) { m.base[i] = 0; m.over[i] = fl.solid.get(i); m.solid[i] = 1; } }
  const [sx, sy] = fl.start, [ex, ey] = fl.end, free = (x, y) => !m.solid[y * w + x] && m.base[y * w + x] != 6, snug = (x, y) => around(n => !m.solid[n] && !m.ev[n % w + ',' + Math.floor(n / w)], y * w + x, w);
  m.base[sy * w + sx] = 11; m.ev[sx + ',' + sy] = f ? { go: [id, f - 1, 'end'] } : { leave: 1 };
  if (!last) { m.base[ey * w + ex] = 10; m.ev[ex + ',' + ey] = { go: [id, f + 1] }; }
  fl.chests.forEach(([x, y], i) => { const l = loot[i]; m.chests.push({ x, y, it: typeof l == 'string' ? 0 : l, g: typeof l == 'string' ? +l.slice(1) : 0 }); });
  if (last && !d.town || id == 'void') for (const s of [1, 0]) if (!m.altar) for (const [a, b] of [[1, -1], [-1, -1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]]) if (free(sx + a, sy + b) && whole(m, sx + a, sy + b) && (!s || snug(sx + a, sy + b))) { m.altar = [sx + a, sy + b]; m.solid[(sy + b) * w + sx + a] = 1; break; }
  if (last && d.boss) m.boss = [ex, ey, d.boss];
  // A lamp marks each room where three or more ways meet, so that the player knows the room again.
  if (fl.rooms) {
    let k = 0; const far = (x, y, [a, b], n) => Math.abs(x - a) + Math.abs(y - b) > n; for (const c of m.chests) m.solid[c.y * w + c.x] = 1;
    for (const r of fl.rooms) if (r.n.length > 2) for (const [a, b] of [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const x = r.cx + a, y = r.cy + b; if (free(x, y) && far(x, y, fl.start, 3) && far(x, y, fl.end, 4) && m.chests.every(c => far(x, y, [c.x, c.y], 1)) && whole(m, x, y) && snug(x, y)) { m.solid[y * w + x] = 1; m.over[y * w + x] = 8; (m.lamps ||= []).push([x, y, k++ % 4]); break; } }
    for (const c of m.chests) m.solid[c.y * w + c.x] = 0;
  }
  for (const [x, y] of [...fl.levers || [], ...fl.dial ? [fl.dial] : []]) m.solid[y * w + x] = 1;
  if (art) Object.assign(m, { levers: fl.levers, gates: fl.levers[0] && fl.gates, dial: fl.dial, clock: fl.clock || last && [ex, ey], rate: .4 });
  Object.assign(m, { id, floor: f, name: d.name || SITES[d.site].n, start: [sx, sy, 'down'], end: [ex, ey, 'down'], exit: 'world', music: d.music, hue: d.hue || LIGHT[d.theme] && [0, 1, LIGHT[d.theme]], sheet: 'dun_' + d.theme, zone, backdrop: d.backdrop, dun: 1, town: d.town, dark: !d.town, hazard: d.theme, multi: d.floors.length > 1 });
  return m;
}
const spotFor = (m, n) => { // Put dungeon people near the room centre given as a step count from the entrance.
  const q = [m.start.slice(0, 2)], seen = new Set([q[0] + '']), taken = new Set(m.npcs.map(o => o.x + ',' + o.y)); let i = 0;
  for (; i < q.length; i++) { const [x, y] = q[i]; if (i >= n && !m.ev[x + ',' + y] && !taken.has(x + ',' + y)) return [x, y]; for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const k = [x + a, y + b]; if (!seen.has(k + '') && !m.solid[k[1] * m.w + k[0]]) { seen.add(k + ''); q.push(k); } } }
  return q[q.length - 1];
};
const built = {};
export function getMap(id, floor = 0) {
  const key = id + floor; if (built[key]) return built[key];
  const m = id == 'castle' ? castle() : TOWNS[id] ? town(id) : dungeon(id, floor);
  m.key = key;
  for (const n of NPCS[id] || []) {
    if ((n.fl || 0) != floor) continue;
    let [x, y] = n.near != null ? spotFor(m, n.near) : [n.x, n.y];
    if (m.solid[y * m.w + x] && !n.force) { const s = spotNear(m, x, y); [x, y] = s; }
    m.npcs.push({ ...n, x, y, hx: x, hy: y, px: 0, py: 0, dir: n.d || 'down', p: 0 });
  }
  // An inn in a cave has no building. Its bunks stand together near the keeper, each with its head at a wall, and close no way.
  const inn = m.dun && m.npcs.find(n => n.shop == 'inn'), w = m.w, open = i => !m.solid[i] && !m.ev[i % w + ',' + Math.floor(i / w)] && !m.chests.some(c => c.y * w + c.x == i) && !m.npcs.some(n => n.y * w + n.x == i);
  const bunk = (x, y) => { const i = y * w + x; if (m.beds.length < 3 && x > 0 && x < w && y > 1 && y < m.h && open(i) && m.base[i - w] > 2 && m.base[i - w] < 6 && around(open, i, w)) { m.solid[i] = 1; m.beds.push([x, y]); } };
  if (inn) { m.beds = []; for (let r = 1; r < 8; r++) for (let y = inn.y - r; y <= inn.y + r; y++) for (let x = inn.x - r; x <= inn.x + r; x++) if (!m.beds.length) bunk(x, y);
    const [bx, by] = m.beds[0] || []; for (let k = 0; k < 2 && bx; k++) for (let d = 1; d < 6; d++) { bunk(bx + d, by); bunk(bx - d, by); } }
  // The delver drill stands two tiles wide at a wall, and closes no way. Its top half covers the wall. The Foreman stands beside it.
  const fore = m.npcs.find(n => n.f == 'grubb'), wall = i => m.base[i] > 2 && m.base[i] < 6;
  if (fore) for (let r = 1; r < 9; r++) for (let y = fore.y - r; y <= fore.y + r; y++) for (let x = fore.x - r; x <= fore.x + r; x++) { const i = y * w + x; if (m.drill || x < 1 || x > w - 3 || y < 2 || y >= m.h || !open(i) || !open(i + 1) || !wall(i - w) || !wall(i + 1 - w)) continue; m.solid[i] = m.solid[i + 1] = 1; const side = [i - 1, i + w, i + w + 1, i + 2].find(t => open(t) && around(open, t, w)); if (side && around(open, i, w) && around(open, i + 1, w)) { m.drill = [x, y]; fore.x = fore.hx = side % w; fore.y = fore.hy = Math.floor(side / w); } else m.solid[i] = m.solid[i + 1] = 0; }
  return built[key] = m;
}
function spotNear(m, X, Y) { for (let r = 1; r < 8; r++) for (let y = Y - r; y <= Y + r; y++) for (let x = X - r; x <= X + r; x++) if (x > 0 && y > 0 && x < m.w && y < m.h && !m.solid[y * m.w + x] && !m.ev[x + ',' + y] && !m.npcs.some(n => n.x == x && n.y == y)) return [x, y]; return [X, Y]; }
export const allMapKeys = () => ['castle', ...Object.keys(TOWNS)].map(k => [k, 0]).concat(Object.entries(DUNGEONS).flatMap(([k, d]) => d.floors.map((_, i) => [k, i])));
