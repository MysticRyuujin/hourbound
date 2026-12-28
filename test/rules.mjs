// Rules and save-letter regressions.
import './stub.mjs';
import assert from 'node:assert/strict';
const { newBattle, playRound, doRewind, newChar, covered, maxHp } = await import('../src/core.js');
const { encode, decode, freshState } = await import('../src/save.js');
const { objective } = await import('../src/story.js');
const party = () => [0, 1, 3, 4].map((c, i) => newChar(c, 'P' + i));
const actors = back => { const b = newBattle(party(), ['imp', 'imp'], { back }); b.inv = {}; b.party.forEach(c => c.hp = 9999); b.foes.forEach(f => f.hp = 9999); const s = new Set(); for (const ev of playRound(b, b.party.map(() => ({ k: 'fight', t: b.foes[0] })))) for (const e of ev) if (e.e == 'act') s.add(e.u.foe ? 'foe' : 'party'); return [...s].sort().join(); };
assert.equal(actors(1), 'party'); assert.equal(actors(-1), 'foe'); assert.equal(actors(0), 'foe,party');
{ const b = newBattle(party(), ['odile'], { rewind: true, boss: true }); b.inv = {}; b.party.forEach(c => c.hp = 9999); const max = b.foes[0].hp; [...playRound(b, [])]; b.foes[0].hp = 10; let ev = []; for (const e of playRound(b, [])) ev.push(...e); const h = ev.find(e => e.e == 'heal' && e.t == b.foes[0]); assert.ok(b.foeRewound); assert.equal(h.v, max - 10); assert.ok(doRewind(b)); assert.ok(!b.foeRewound); assert.equal(b.foes[0].hp, 10); }
const G = () => Object.assign(freshState(), { party: party(), map: 'castle', x: 15, y: 12, gold: 500 });
const bad = (n, f) => { const g = G(); f(g); let s; try { s = encode(g); } catch { return; } assert.throws(() => decode(s), undefined, n); };
{ const g = G(); g.gold = 2e6; g.repel = 200; g.party[1].st.poison = 99; const d = decode(encode(g)); assert.equal(d.gold, 1048575); assert.equal(d.repel, 200); assert.equal(d.party[1].st.poison, 99); assert.equal(encode(d), encode(g)); }
bad('map', g => g.map = 'nowhere'); bad('floor', g => g.floor = 7); bad('place', g => g.x = 127); bad('level 0', g => g.party[0].lv = 0); bad('level 60', g => g.party[0].lv = 60); bad('class', g => g.party[0].cls = 15); bad('item', g => g.party[0].eq[0] = 511); bad('slot', g => g.party[0].eq[0] = 200); bad('spell', g => g.party[0].sp = [17]); bad('hours', g => g.hours = [1, 1]); bad('all dead', g => g.party.forEach(c => c.hp = 0));
for (const s of ['', 'abc', 'A'.repeat(5000), '💥', encode(G()).slice(0, -4)]) assert.throws(() => decode(s));
for (let n = 0; n < 3000; n++) { const s = [...encode(G())]; s[3 + Math.random() * (s.length - 3) | 0] = 'x'; try { decode(s.join('')); } catch { } }
assert.match(objective({ flags: { quest: 1, corvane: 1, met: 1, ship: 1, canal: 1, skystone: 1, airship: 1, airbell: 1, dawn: 1 } }), /^Dusk/);
assert.match(objective({ flags: { quest: 1, corvane: 1, met: 1, ship: 1, canal: 1, dusk: 1, boat: 1, noon: 1, dawn: 1, airbell: 1, airship: 1, skystone: 1 } }), /^Midnight/);
{ const b = newBattle(party(), ['cultist', 'imp', 'imp'], {}); assert.deepEqual(b.foes.map(f => f.rear), [true, false, false]); assert.ok(covered(b, b.foes[0])); b.foes[1].hp = b.foes[2].hp = 0; assert.ok(!covered(b, b.foes[0]));
  assert.equal(newBattle(party(), ['wolf', 'wolf', 'wolf', 'wolf'], {}).foes.filter(f => f.rear).length, 2); assert.equal(newBattle(party(), ['cultist', 'cultist'], {}).foes.filter(f => f.rear).length, 0); assert.equal(newBattle(party(), ['pirate', 'brinejaw', 'pirate'], { boss: 1 }).foes.filter(f => f.rear).length, 0); }
{ const cast = (ids, cmd) => { const b = newBattle(party(), ids, {}); b.inv = { 1: 9, 6: 9 }; b.party[2].mp = 50; b.party.forEach(c => c.hp = c.hp && 9999); b.foes.forEach(f => f.agi = 0); const cmds = [null, null, null, null]; cmds[2] = { ...cmd, t: b.foes[0] }; const ev = []; for (const e of playRound(b, cmds)) ev.push(...e); return { b, ev }; };
  for (const cmd of [{ k: 'magic', id: 0 }, { k: 'magic', id: 6 }, { k: 'item', id: 1 }]) { const { b, ev } = cast(['skeleton', 'imp'], cmd); assert.ok(ev.some(e => e.e == 'dmg' && e.t == b.foes[0])); assert.ok(!ev.some(e => e.t == b.foes[1] && e.e == 'dmg')); }
  assert.equal(cast(['skeleton', 'imp'], { k: 'item', id: 6 }).b.foes[0].hp, 0); assert.ok(cast(['mourne'], { k: 'item', id: 6 }).b.foes[0].hp > 0); }
{ const solo = (cls, cmd, ids = ['imp']) => { const p = party(); p[0] = newChar(cls, 'Z'); const b = newBattle(p, ids, { rewind: true, boss: ids[0] == 'corvane' }); b.inv = {}; b.party.forEach(c => c.hp = 9999); b.foes.forEach(f => f.hp = f.mhp = 9999); const go = c => { const ev = []; for (const e of playRound(b, [c, null, null, null])) ev.push(...e); return ev; }; return { b, go, ev: cmd && go(cmd) }; };
  { const { b, ev } = solo(0, { k: 'cover' }, ['wolf', 'wolf', 'wolf']); assert.ok(ev.filter(e => e.e == 'dmg' && !e.t.foe).every(e => e.t == b.party[0])); }
  { const { b, go } = solo(1, null, ['corvane']); for (let i = 0; i < 40 && !b.foes[0].robbed; i++) go({ k: 'steal', t: b.foes[0] }); assert.equal(b.inv[4], 1); assert.ok(doRewind(b)); assert.ok(!b.inv[4] && !b.foes[0].robbed); for (let i = 0; i < 40; i++) go({ k: 'steal', t: b.foes[0] }); assert.equal(b.inv[4], 1); }
  { const { b, go } = solo(1); let g = 0; for (let i = 0; i < 60; i++) { b.foes[0].robbed = 0; go({ k: 'steal', t: b.foes[0] }); } assert.ok(b.stolen > 0 && Object.keys(b.inv).length); }
  { const avg = f => { let s = 0; for (let i = 0; i < 400; i++) { const { b, go } = solo(2, f ? { k: 'focus' } : null); s += go({ k: 'fight', t: b.foes[0] }).filter(e => e.e == 'dmg' && e.t == b.foes[0]).reduce((a, e) => a + e.v, 0); assert.ok(!b.party[0].st.focus); } return s / 400; }; const q = avg(1) / avg(0); assert.ok(q > 2.2 && q < 3.1, 'focus ' + q); } }
// Common foes act, and a covering Knight strikes back.
{ const p = [0, 1, 3, 4].map(c => { const x = newChar(c, 'x'); x.lv = 5; x.hp = maxHp(x); return x; }), b = newBattle(p, ['wolf', 'wolf']); let hits = 0, back = 0;
  for (let i = 0; i < 40; i++) { b.foes.forEach(f => f.hp = f.mhp); p.forEach(c => c.hp = maxHp(c)); for (const ev of playRound(b, [{ k: 'cover' }, { k: 'guard' }, { k: 'guard' }, { k: 'guard' }])) { hits += ev.filter(e => e.e == 'dmg' && !e.t.foe).length; back += ev.filter(e => e.m == 'Counter').length; } }
  assert.ok(hits > 20 && back > 20); }
// Scan reveals a foe and does no harm.
{ const x = newChar(3, 'x'); x.sp = [16]; x.mp = 9; const b = newBattle([x], ['solgarr'], { boss: 1 }), t = b.foes[0], ev = [...playRound(b, [{ k: 'magic', id: 16, t }])].flat(); assert.ok(!ev.some(e => e.e == 'dmg' && e.t == t)); if (ev.some(e => e.e == 'scan')) assert.ok(t.seen && t.hp == t.mhp && x.mp <= 7); }
const { MON } = await import('../src/data.js');
// The bestiary survives a save, also when every foe is in it.
{ const g = G(); for (const id in MON) g.dex[id] = [127, 1]; const s = encode(g); assert.deepEqual(decode(s).dex, g.dex); assert.ok(s.length < 1000, 'letter ' + s.length); }
// Letters from the second version still load. New flags and items survive a round trip.
{ const g = decode('!agM$*$?U8!B=NSAAnu3i9w2uMjTBwtjXsxtTnW5-=3KFAJkaPt3bWAAAAAAHtFXxrpGTMEkSSAAAkSA7MDozAAAAAAprXcdfKMne!oKqAACLADevgYpmiAAACtjXx6goUWSbnWAAAJvAPp3-SAAA5tXJgRjJUBkSiWCiaGBiaGBiWCAACBAASNCiSAABArEAAAAuKAUCnKKCUWoKMYAvFSCiXBLDWSroTUk7ANBaEzPjDCYFNMai2EJASSjBDCJ5BrMSpnPKcW5wtDWYsQAeC9KzdkHExLgA=F9Vz8nRKgXACANArBzJiVAtBeEJJ2AkDELJeUJn2LkZFCLNWsAUBnFKCUNnsNUbn5'); assert.equal(g.party[0].lv, 42); assert.equal(g.map, 'void'); assert.ok(!g.flags.kept && !g.inv[14]); assert.deepEqual(g.dex.nyxathor, [1, 0]); assert.ok(!g.dex.odile && !g.dex.slime); g.flags.kept = 1; g.inv[14] = 3; assert.deepEqual(decode(encode(g)), g); }
// Letters from the first version still load.
{ const g = decode('r6wH8*iB$$iATcAABG5JECHxsvGLEFzWi2eiAbV+=GeAAHkZwEAAAAAAAAACZBUDFaABVVq4JnWAiiA5iBnAAAAAAAPeFJNRruEe!oKqAAB6ADVAAAppAAAABXzWi2Ej5cSbwQVQAH9APJAbQAAAFAAKQGirgEizJFAzNDAzJiaKArLBSNCSLBiaJSJJEAASNGiaKBAiSCBiaEAAiTAt5iKBUEnjKLUnouAWArFSUkFEtLaAzFiVA7ENKaW2BkJSAijCCGETrDSYjPJcU5stDWYsQAeC9K2DkZFA'); assert.equal(g.flags.relay, 1); assert.equal(g.inv[408], 1); assert.equal(g.inv[409], undefined); assert.ok(!g.flags.hard); assert.deepEqual(decode(encode(g)), g); }
console.log('rules ok');
