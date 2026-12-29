// Save data. The sandbox blocks localStorage, so a journal can also travel as text: "ratspeak".
import { newChar, maxHp, maxMp, alive } from './core.js';
import { ITEMS, SPELLS, MAXLV, MON } from './data.js';
import { getMap, DUNGEONS } from './maps.js';
const FLAGS = ['quest', 'corvane', 'met', 'ship', 'grubb', 'mainspring', 'canal', 'dusk', 'boat', 'key', 'noon', 'journal', 'skystone', 'airship', 'airbell', 'promoted', 'dawn', 'midnight', 'betrayed', 'oath', 'echo0', 'echo1', 'echo2', 'echo3', 'ended', 'unlocked', 'r_vesper', 'r_saltmere', 'r_fennick', 'r_harrowgate', 'r_lumen', 'r_frosthollow', 'r_cloudrest', 'r_delver', 'relay', 'bogmaw', 'mourne', 'solgarr', 'rimewarden', 'hourwyrm', 'thalassa', 'nyxathor', 'hard', 'gerald', 'kept', 'refused', 'odile'];
export const MAPIDS = ['world', 'castle', 'vesper', 'saltmere', 'fennick', 'harrowgate', 'lumen', 'frosthollow', 'cloudrest', 'observatory', 'mire', 'delver', 'barrow', 'cinder', 'frostfang', 'trial', 'sunken', 'tower', 'void'];
const ITEMIDS = Object.keys(ITEMS).map(Number), FOEIDS = Object.keys(MON);
const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789-+*=?!$%@#&'.slice(0, 64);
class Bits { constructor(s) { this.b = []; this.i = 0; if (s) for (const c of s) { const v = AB.indexOf(c); if (v < 0) throw Error('bad'); for (let k = 5; k >= 0; k--) this.b.push(v >> k & 1); } }
  w(v, n) { for (let k = n - 1; k >= 0; k--) this.b.push(Math.floor(v / 2 ** k) & 1); } r(n) { let v = 0; while (n--) { if (this.i >= this.b.length) throw Error('short'); v = v * 2 + this.b[this.i++]; } return v; }
  str() { while (this.b.length % 6) this.b.push(0); let s = ''; for (let i = 0; i < this.b.length; i += 6) s += AB[parseInt(this.b.slice(i, i + 6).join(''), 2)]; return s; } }
const crc = s => { let h = 0x811c9dc5; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h % 262144; };
export function encode(G) {
  const o = new Bits(); o.w(7, 4);
  for (const f of FLAGS) o.w(G.flags[f] ? 1 : 0, 1);
  o.w(Math.min(G.gold, 1048575), 20); o.w(G.repel, 9); o.w(Math.min(G.time / 60 | 0, 1048575), 20); o.w(MAPIDS.indexOf(G.map), 5); o.w(G.floor, 3); o.w(G.x, 7); o.w(G.y, 7);
  for (const v of [G.ship, G.air]) { o.w(v ? 1 : 0, 1); if (v) { o.w(v.x, 7); o.w(v.y, 7); } }
  o.w(G.hours.length, 3); G.hours.forEach(h => o.w(h, 2));
  for (const c of G.party) { o.w(c.cls, 4); o.w(c.lv, 6); o.w(c.xp, 20); o.w(c.hp, 10); o.w(c.mp, 9); o.w(c.st.poison ? 1 : 0, 1); for (let i = 0; i < 7; i++) o.w(Math.max(0, (c.name.charCodeAt(i) || 32) - 32), 7); for (const e of c.eq) o.w(e, 9); for (let i = 0; i < 40; i++) o.w(c.sp.includes(i) ? 1 : 0, 1); }
  for (const id of ITEMIDS) { const n = G.inv[id] || 0; o.w(n ? 1 : 0, 1); if (n) o.w(n, 7); }
  o.w(G.chests.size, 7); for (const k of G.chests) { const m = k.split(':'); o.w(MAPIDS.indexOf(m[0]), 5); o.w(+m[1], 3); o.w(+m[2], 3); }
  for (const id of FOEIDS) { const e = G.dex[id]; o.w(e ? 1 : 0, 1); if (e) { o.w(e[0], 7); o.w(e[1], 1); } }
  const fl = Object.keys(G.seen); o.w(fl.length, 5); for (const k of fl) { const [m, f] = k.split(':'); o.w(MAPIDS.indexOf(m), 5); o.w(+f, 3); for (let i = 0; i < 100; i++) o.w(G.seen[k][i] ? 1 : 0, 1); }
  for (const id of FOEIDS) if (G.dex[id]) o.w(G.dex[id][2] || 0, 6);
  o.w(G.mail ? 1 : 0, 6);
  const s = o.str(), c = new Bits(); c.w(crc(s), 18); return c.str() + s;
}
export function decode(s) {
  const need = ok => { if (!ok) throw Error('range'); };
  need(s.length < 4000); s = s.replace(/[^A-Za-z0-9+*=?!$%@#&-]/g, ''); const body = s.slice(3); const c = new Bits(s.slice(0, 3)).r(18); if (c != crc(body)) throw Error('crc');
  const i = new Bits(body); const v = i.r(4); if (v != 6 && v != 7) throw Error('version'); const G = freshState();
  for (const f of FLAGS) if (i.r(1)) G.flags[f] = 1;
  G.gold = i.r(20); G.repel = i.r(9); G.time = i.r(20) * 60; G.map = MAPIDS[i.r(5)]; G.floor = i.r(3); G.x = i.r(7); G.y = i.r(7);
  need(G.map && G.floor < (DUNGEONS[G.map]?.floors.length || 1)); if (G.map != 'world') { const m = getMap(G.map, G.floor); need(G.x < m.w && G.y < m.h); }
  for (const k of ['ship', 'air']) if (i.r(1)) G[k] = { x: i.r(7), y: i.r(7) };
  const h = i.r(3); for (let k = 0; k < h; k++) G.hours.push(i.r(2)); need(new Set(G.hours).size == h);
  for (let p = 0; p < 4; p++) { const cls = i.r(4); need(cls < 12); const c = newChar(cls % 6, ''); c.cls = cls; c.lv = i.r(6); need(c.lv > 0 && c.lv <= MAXLV); c.xp = i.r(20); c.hp = i.r(10); c.mp = i.r(9); if (i.r(1)) c.st.poison = 99; let n = ''; for (let k = 0; k < 7; k++) n += String.fromCharCode(i.r(7) + 32); c.name = n.replace(/[^ -~]/g, '').trim(); c.eq = c.eq.map((_, k) => { const e = i.r(9); need(!e || ITEMS[e]?.s == k); return e; }); c.sp = []; for (let k = 0; k < 40; k++) if (i.r(1)) { need(SPELLS[k]); c.sp.push(k); } c.hp = Math.min(c.hp, maxHp(c)); c.mp = Math.min(c.mp, maxMp(c)); G.party.push(c); }
  need(G.party.some(alive));
  for (const id of ITEMIDS) if ((v > 6 || id < 15 || id > 18) && i.r(1)) G.inv[id] = i.r(7); // A version 6 letter has no single cures (items 15 to 18).
  const n = i.r(7); for (let k = 0; k < n; k++) G.chests.add(MAPIDS[i.r(5)] + ':' + i.r(3) + ':' + i.r(3));
  for (const id of FOEIDS) if (i.r(1)) G.dex[id] = [i.r(7), i.r(1)];
  for (let n = i.r(5); n--;) { const s = G.seen[MAPIDS[i.r(5)] + ':' + i.r(3)] = []; for (let q = 0; q < 100; q++) if (i.r(1)) s[q] = 1; }
  // Older letters end here or after the next line, with fewer than 6 bits of padding. They have no learned weak points or no unread post.
  if (i.b.length - i.i > 5) for (const id of FOEIDS) if (G.dex[id]) G.dex[id][2] = i.r(6);
  if (i.b.length - i.i > 5) G.mail = i.r(6);
  return G;
}
export const freshState = () => ({ party: [], inv: {}, dex: {}, seen: {}, gold: 0, flags: {}, chests: new Set(), hours: [], map: 'world', floor: 0, x: 53, y: 44, dir: 'down', ship: null, air: null, time: 0, steps: 0, mode: 'walk', repel: 0, mail: 0 });
let mem = {};
// A write can fail while reads still work. Memory keeps only what the disk refused, so that a newer save from another tab still loads.
const store = { get(k) { try { return mem[k] ?? localStorage.getItem('hourbound.' + k); } catch { } }, set(k, v) { try { localStorage.setItem('hourbound.' + k, v); delete mem[k]; return true; } catch { mem[k] = v; return false; } } };
// A finished journey has its own slot, so that it never replaces a journey in progress.
// An autosave writes that slot only for the journey that came from it. A finished journey from a letter or an old save needs a manual save first.
let wonOf;
export const saveTo = (slot, G) => { if (!G.flags.ended) return store.set(slot, encode(G)); if (slot == 'auto' && wonOf != G) return true; wonOf = G; return store.set('won', encode(G)); };
export const loadFrom = slot => { const s = store.get(slot); if (!s) return null; try { const G = decode(s); if (slot == 'won') wonOf = G; return G; } catch { return null; } };
export const getOpt = () => { try { return JSON.parse(store.get('opt') || 'null'); } catch { return null; } };
export const setOpt = o => store.set('opt', JSON.stringify(o));
