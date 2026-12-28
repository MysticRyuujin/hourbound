import { makeWorld, W, T, SITES, walkable, idx, GATE, CANAL, landable, makeFloor, wrap } from '../src/world.js';
const t0 = performance.now(), m = makeWorld(); console.log('gen ms', (performance.now() - t0).toFixed(0));
const sea = t => t == 9 || t == 10;
function reach({ gate, canal, ship, boat }) {
  const land = new Uint8Array(W * W), water = new Uint8Array(W * W), S = idx(53, 45), L = [S], Q = []; land[S] = 1;
  const nb = c => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => idx(c % W + a, (c / W | 0) + b));
  let docked = false;
  while (L.length || Q.length) {
    while (L.length) { const c = L.pop(); for (const n of nb(c)) { if (land[n]) continue; if (n == idx(GATE.x, GATE.y) && !gate) continue; if (walkable(m[n]) || boat && m[n] == T.river) { land[n] = 1; L.push(n); } } }
    if (ship && !docked && land[idx(80, 67)]) { docked = true; const d = nb(idx(79, 67)).concat(idx(78, 67), idx(77, 67), idx(76, 67)).find(n => sea(m[n])); water[d] = 1; Q.push(d); }
    while (Q.length) { const c = Q.pop(); for (const n of nb(c)) { if (sea(m[n]) || canal && m[n] == T.rock) { if (!water[n]) { water[n] = 1; Q.push(n); } } else if (walkable(m[n]) && !land[n]) { land[n] = 1; L.push(n); } } }
  }
  for (let i = 0; i < W * W; i++) land[i] |= water[i];
  return land;
}
const st = { start: {}, gate: { gate: 1 }, ship: { gate: 1, ship: 1 }, canal: { gate: 1, ship: 1, canal: 1 }, boat: { gate: 1, ship: 1, canal: 1, boat: 1 } };
for (const k in st) { const r = reach(st[k]); console.log(k.padEnd(6), Object.entries(SITES).filter(([n, s]) => r[idx(s.x, s.y + 1)]).map(e => e[0]).join(' ')); }
if (process.argv[2]) { const C = ['.', ',', 'f', '^', 'h', 'd', 'm', 's', 'p', '~', '~', '=', '=', '+', '#', '#', 'a', 't', 'M', 'v', 'X'];
  const s = {}; Object.entries(SITES).forEach(([n, v]) => { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) s[idx(v.x + a, v.y + b)] = n[0].toUpperCase(); });
  for (let y = 0; y < W; y++) console.log(Array.from({ length: W }, (_, x) => s[idx(x, y)] || C[m[idx(x, y)]]).join('')); }
let worst = 0; for (let i = 1; i < 60; i++) { const t = performance.now(); makeFloor(i, { size: 32 + i % 12, style: i % 2 ? 'cave' : 'rooms', chests: 4, hazard: 1, boss: i % 3 == 0 }); worst = Math.max(worst, performance.now() - t); } console.log('floors ok, worst ms', worst.toFixed(0));
if (process.argv[2]) for (const s of ['rooms', 'cave']) { const f = makeFloor(12, { style: s, hazard: 1 }); for (let y = 0; y < f.h; y++) console.log(Array.from({ length: f.w }, (_, x) => x == f.start[0] && y == f.start[1] ? 'S' : x == f.end[0] && y == f.end[1] ? 'E' : f.chests.some(c => c[0] == x && c[1] == y) ? 'C' : f.solid.has(y * f.w + x) ? 'o' : '.,` ##~'[f.b[y * f.w + x]]).join('')); }
