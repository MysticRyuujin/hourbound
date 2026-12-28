// Rules and save-letter regressions.
import './stub.mjs';
import assert from 'node:assert/strict';
const { newBattle, playRound, doRewind, newChar, applyEffect } = await import('../src/core.js');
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
console.log('rules ok');
