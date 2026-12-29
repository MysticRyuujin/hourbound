// Checks every map: all chests, exits, bosses, altars and people can be reached without crossing another exit.
import './stub.mjs';
const { getMap, allMapKeys } = await import('../src/maps.js');
let bad = 0;
for (const [id, f] of allMapKeys()) {
  const m = getMap(id, f), W = m.w, I = (x, y) => y * W + x, block = new Set([...m.chests.map(c => I(c.x, c.y)), ...m.npcs.filter(n => !n.mv && !n.if).map(n => I(n.x, n.y))]);
  if (m.boss) block.add(I(m.boss[0], m.boss[1]));
  const ev = i => m.ev[i % W + ',' + Math.floor(i / W)], S = I(m.start[0], m.start[1]), seen = new Set([S]), q = [S], ok = i => i >= 0 && i < W * m.h && !m.solid[i] && !block.has(i);
  while (q.length) { const i = q.pop(); if (i != S && ev(i) && !ev(i).lock) continue; for (const n of [i + 1, i - 1, i + W, i - W]) if (ok(n) && !seen.has(n)) { seen.add(n); q.push(n); } }
  // The start tile itself is an exit in dungeons: leave it out of the way through.
  if (m.dun) { const s2 = new Set(), q2 = [S + 1, S - 1, S + W, S - W].filter(ok).slice(0, 1); q2.forEach(i => s2.add(i)); while (q2.length) { const i = q2.pop(); if (ev(i)) continue; for (const n of [i + 1, i - 1, i + W, i - W]) if (ok(n) && !s2.has(n)) { s2.add(n); q2.push(n); } } seen.clear(); s2.forEach(v => seen.add(v)); seen.add(S); }
  const adj = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen.has(I(x + a, y + b))), miss = [];
  m.chests.forEach(c => adj(c.x, c.y) || miss.push(`chest ${c.x},${c.y}`)); m.npcs.forEach(n => adj(n.x, n.y) || seen.has(I(n.x, n.y)) || miss.push(`npc ${n.s}@${n.x},${n.y}`)); if (m.boss && !adj(m.boss[0], m.boss[1])) miss.push('boss'); if (m.altar && !adj(...m.altar)) miss.push('altar'); if ((id == 'void' || m.boss) && !m.altar) miss.push('no altar');
  for (const k in m.ev) if (!m.ev[k].lock && !seen.has(I(...k.split(',').map(Number)))) miss.push('exit ' + k);
  // A shop building has no hole, and an object in a dungeon closes no way: the walk round it stays short.
  for (const k in m.ev) if (m.ev[k].shop) { const [x, y] = k.split(',').map(Number); for (let j = 0; j < 15; j++) if (m.over[I(x - 2 + j % 5, y - (j / 5 | 0))] < 0) { miss.push('hole in the ' + m.ev[k].shop + ' shop'); break; } }
  if (m.dun) { const open = i => ok(i) && !ev(i); for (const i of [...m.chests.map(c => I(c.x, c.y)), ...m.altar ? [I(...m.altar)] : [], ...[...m.solid.keys()].filter(i => m.solid[i] && (m.over[i] > 0 && m.base[i] < 3 || m.base[i] == 6))]) { const nb = [i + 1, i - 1, i + W, i - W].filter(open);
    if (!nb.every(a => { const d = new Map([[a, 0]]), q = [a]; for (const c of q) if (d.get(c) < 16) for (const n of [c + 1, c - 1, c + W, c - W]) if (n != i && open(n) && !d.has(n)) { d.set(n, d.get(c) + 1); q.push(n); } return nb.every(n => d.has(n)); })) miss.push(`the object at ${i % W},${Math.floor(i / W)} closes a way`); } }
  // With the great hand, a state is a place and a hand position. From every state that the party can reach, both stairs and every chest must stay in reach.
  if (m.gates) {
    const gate = i => m.gates[i % W + ',' + Math.floor(i / W)], lever = i => m.levers.filter(([x, y]) => Math.abs(x - i % W) + Math.abs(y - Math.floor(i / W)) == 1), E = I(m.end[0], m.end[1]);
    const reach = s0 => { const r = new Set([s0]), q = [s0]; for (const s of q) { const i = s >> 2, h = s & 3; if (s != s0 && ev(i)) continue; const nx = [i + 1, i - 1, i + W, i - W].filter(n => ok(n) && (gate(n) == null || gate(n) == h)).map(n => n * 4 + h); for (const l of lever(i)) nx.push(i * 4 + (h + l[2]) % 4); for (const n of nx) if (!r.has(n)) { r.add(n); q.push(n); } } return r; };
    const all = new Set([...reach(S * 4), ...reach(E * 4)]), hands = new Set([...all].map(s => s & 3));
    for (const s of all) { const r = reach(s), at = i => [0, 1, 2, 3].some(h => r.has(i * 4 + h)); if (!at(S) || !at(E) || !m.chests.every(c => [1, -1, W, -W].some(o => at(I(c.x, c.y) + o)))) { miss.push(`shut in at ${(s >> 2) % W},${Math.floor((s >> 2) / W)} with hand ${s & 3}`); break; } }
    if (hands.size < 4) miss.push('the hand cannot reach every position');
  }
  console.log(miss.length ? 'BAD ' : 'ok  ', id, f, `${m.w}x${m.h}`, `chests ${m.chests.length}`, miss.join('; ')); if (miss.length) { bad++; if (process.argv[2]) for (let y = 0; y < m.h; y++) console.log(Array.from({ length: W }, (_, x) => x == m.start[0] && y == m.start[1] ? 'S' : m.boss && x == m.boss[0] && y == m.boss[1] ? 'B' : m.chests.some(c => c.x == x && c.y == y) ? 'C' : m.altar && m.altar[0] == x && m.altar[1] == y ? 'A' : m.solid[I(x, y)] ? (m.over[I(x, y)] >= 0 ? 'o' : '#') : seen.has(I(x, y)) ? '.' : '?').join('')); }
}
{ // With every person standing still, each door, stair, chest and person must be reachable.
  const { NPCS } = await import('../src/story.js'); const miss = [];
  for (const [id, f] of allMapKeys()) { const m = getMap(id, f), solid = (x, y) => x < 0 || y < 0 || x >= m.w || y >= m.h || m.solid[y * m.w + x] || m.chests.some(c => c.x == x && c.y == y) || m.npcs.some(n => n.x == x && n.y == y), [sx, sy] = m.start, seen = new Set([sx + ',' + sy]), q = [[sx, sy]];
    for (const [x, y] of q) for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const k = (x + a) + ',' + (y + b); if (!seen.has(k) && !solid(x + a, y + b)) { seen.add(k); if (!m.ev[k] || m.ev[k].lock) q.push([x + a, y + b]); } }
    const near = (x, y) => [[0, 1], [1, 0], [0, -1], [-1, 0], [0, 2]].some(([a, b]) => seen.has((x + a) + ',' + (y + b)));
    for (const n of m.npcs) if (!near(n.x, n.y)) miss.push(`${id}${f} person ${n.s} at ${n.x},${n.y}`); for (const c of m.chests) if (!near(c.x, c.y)) miss.push(`${id}${f} chest`); for (const k in m.ev) if (!seen.has(k)) miss.push(`${id}${f} ${JSON.stringify(m.ev[k])} at ${k}`); }
  console.log(miss.length ? 'BLOCKED ' + miss.join(' | ') : 'ok people'); bad += miss.length; }
if (!getMap('delver', 0).town || !getMap('delver', 0).dun) { console.log('BAD  Delver Hold must be a town and a dungeon'); bad++; }
process.exit(bad ? 1 : 0);
