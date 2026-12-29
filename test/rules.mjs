// Rules and save-letter regressions.
import './stub.mjs';
import assert from 'node:assert/strict';
const { newBattle, playRound, doRewind, newChar, covered, maxHp } = await import('../src/core.js');
const { encode, decode, freshState, saveTo, loadFrom } = await import('../src/save.js');
const { objective } = await import('../src/story.js');
const party = () => [0, 1, 3, 4].map((c, i) => newChar(c, 'P' + i));
// A blow at a fallen foe goes to the front row. A spell at a fallen foe goes to the back row.
{ const hit = cmd => { const b = newBattle(party(), ['cultist', 'imp', 'imp'], {}); b.inv = {}; b.party.forEach(c => { c.hp = 9999; c.mp = 99; }); b.foes.forEach(f => { f.hp = f.mhp = 9999; f.agi = 0; }); const dead = b.foes[2]; dead.hp = 0; const cmds = [null, null, null, null]; cmds[cmd.k == 'magic' ? 3 : 0] = { ...cmd, t: dead }; for (const ev of playRound(b, cmds)) for (const e of ev) if (['dmg', 'miss'].includes(e.e) && e.t.foe) return e.t.rear ? 'back' : 'front'; };
  for (let i = 0; i < 20; i++) { assert.equal(hit({ k: 'fight' }), 'front'); assert.equal(hit({ k: 'magic', id: 20 }), 'back'); } }
const actors = back => { const b = newBattle(party(), ['imp', 'imp'], { back }); b.inv = {}; b.party.forEach(c => c.hp = 9999); b.foes.forEach(f => f.hp = 9999); const s = new Set(); for (const ev of playRound(b, b.party.map(() => ({ k: 'fight', t: b.foes[0] })))) for (const e of ev) if (e.e == 'act') s.add(e.u.foe ? 'foe' : 'party'); return [...s].sort().join(); };
assert.equal(actors(1), 'party'); assert.equal(actors(-1), 'foe'); assert.equal(actors(0), 'foe,party');
// A rewind repeats the first strike or the ambush. An ambushed party has no orders, so Guard and Cover do nothing.
{ const replay = back => { const b = newBattle(party(), ['imp', 'imp'], { back, rewind: true }); b.inv = {}; b.party.forEach(c => c.hp = 9999); b.foes.forEach(f => f.hp = 9999);
    const go = () => { const s = new Set(); for (const ev of playRound(b, [{ k: 'cover' }, { k: 'guard' }, { k: 'guard' }, { k: 'guard' }])) for (const e of ev) if (e.e == 'act') s.add(e.u.foe ? 'foe' : 'party'); return [...s].join() + (b.party.some(u => u.guard || u.cover) ? ' guarded' : ''); };
    const first = go(); assert.equal(b.back, 0); assert.ok(doRewind(b)); assert.equal(b.back, back); assert.equal(go(), first); return first; };
  assert.equal(replay(1), 'party guarded'); assert.equal(replay(-1), 'foe'); }
{ const b = newBattle(party(), ['odile'], { rewind: true, boss: true }); b.inv = {}; b.party.forEach(c => c.hp = 9999); const max = b.foes[0].hp; [...playRound(b, [])]; b.foes[0].hp = 10; let ev = []; for (const e of playRound(b, [])) ev.push(...e); const h = ev.find(e => e.e == 'heal' && e.t == b.foes[0]); assert.ok(b.foeRewound); assert.equal(h.v, max - 10); assert.ok(doRewind(b)); assert.ok(!b.foeRewound); assert.equal(b.foes[0].hp, 10); }
const G = () => Object.assign(freshState(), { party: party(), map: 'castle', x: 15, y: 12, gold: 500 });
const bad = (n, f) => { const g = G(); f(g); let s; try { s = encode(g); } catch { return; } assert.throws(() => decode(s), undefined, n); };
{ const g = G(); g.gold = 2e6; g.repel = 200; g.party[1].st.poison = 99; const d = decode(encode(g)); assert.equal(d.gold, 1048575); assert.equal(d.repel, 200); assert.equal(d.party[1].st.poison, 99); assert.equal(encode(d), encode(g)); }
bad('map', g => g.map = 'nowhere'); bad('floor', g => g.floor = 7); bad('place', g => g.x = 127); bad('level 0', g => g.party[0].lv = 0); bad('level 60', g => g.party[0].lv = 60); bad('class', g => g.party[0].cls = 15); bad('item', g => g.party[0].eq[0] = 511); bad('slot', g => g.party[0].eq[0] = 200); bad('spell', g => g.party[0].sp = [17]); bad('hours', g => g.hours = [1, 1]); bad('all dead', g => g.party.forEach(c => c.hp = 0));
for (const s of ['', 'abc', 'A'.repeat(5000), '💥', encode(G()).slice(0, -4)]) assert.throws(() => decode(s));
{ const s = encode(G()); for (let i = 0; i < s.length; i++) assert.throws(() => decode(s.slice(0, i) + (s[i] == 'A' ? 'B' : 'A') + s.slice(i + 1)), undefined, 'changed letter ' + i); }
assert.match(objective({ flags: { quest: 1, corvane: 1, met: 1, ship: 1, canal: 1, skystone: 1, airship: 1, airbell: 1, dawn: 1 } }), /^Dusk/);
assert.match(objective({ flags: { quest: 1, corvane: 1, met: 1, ship: 1, canal: 1, dusk: 1, boat: 1, noon: 1, dawn: 1, airbell: 1, airship: 1, skystone: 1 } }), /^Midnight/);
assert.match(objective({ flags: { midnight: 1, betrayed: 1, refused: 1 } }), /^Stop the great clock/);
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
{ const x = newChar(3, 'x'); x.sp = [16]; x.mp = 9; const b = newBattle([x], ['solgarr'], { boss: 1, back: 1 }), t = b.foes[0], ev = [...playRound(b, [{ k: 'magic', id: 16, t }])].flat(); assert.ok(ev.some(e => e.e == 'scan' && e.t == t)); assert.ok(!ev.some(e => e.e == 'dmg')); assert.ok(t.seen); assert.equal(t.hp, t.mhp); assert.equal(x.mp, 7); }
const { MON } = await import('../src/data.js');
// A boss announces its heavy move at the end of one round and uses it first in the next. A rewind keeps the promise.
{ const b = newBattle(party(), ['mourne2'], { boss: 1, rewind: true }), u = b.foes[0], round = () => { b.party.forEach(c => c.hp = 9999); u.hp = u.mhp; return [...playRound(b, [])].flat(); }, uses = ev => ev.filter(e => e.e == 'act' && e.m == 'Last Light').length; b.inv = {};
  assert.equal(uses(round()), 0); const said = round(); assert.ok(said.some(e => e.e == 'charge' && /readies Last Light/.test(e.m)) && u.tell); assert.equal(uses(round()), 1); assert.ok(!u.tell); assert.ok(doRewind(b) && u.tell); assert.equal(uses(round()), 1); assert.equal(uses(round()), 0); }
// Guard blocks most of an announced weapon blow, as it does for an announced spell.
{ const total = guard => { let s = 0; for (let i = 0; i < 60; i++) { const b = newBattle(party(), ['corvane'], { boss: 1 }), u = b.foes[0]; b.inv = {}; b.round = 2; u.tell = 1; b.party.forEach(c => c.hp = 9999); for (const ev of playRound(b, b.party.map(() => guard && { k: 'guard' }))) for (const e of ev) if (e.e == 'dmg' && !e.t.foe) s += e.v; } return s; }; const q = total(1) / total(0); assert.ok(q > .2 && q < .4, 'guard ' + q); }
// The floor map survives a save.
{ const g = G(); g.seen['mire:1'] = [, 1, , 1]; g.seen['void:4'] = Array(100).fill(1); const d = decode(encode(g)); assert.deepEqual(Object.keys(d.seen), ['mire:1', 'void:4']); assert.deepEqual(Object.keys(d.seen['mire:1']), ['1', '3']); assert.equal(encode(d), encode(g)); }
// The bestiary survives a save, also when every foe is in it.
{ const g = G(); for (const id in MON) g.dex[id] = [127, 1, 63]; const s = encode(g); assert.deepEqual(decode(s).dex, g.dex); assert.ok(s.length < 1000, 'letter ' + s.length); }
// A description has one line of 296 pixels. A shop adds the count to it.
{ const { tw } = await import('../src/gfx.js'), { itemDesc } = await import('../src/menu.js'), { ITEMS, SPELLS, CLASSES } = await import('../src/data.js');
  for (const i in ITEMS) { const o = ITEMS[i], d = itemDesc(+i) + (o.s == null && !o.key ? '  (have 99)' : ''); assert.ok(tw(d) <= 296, `${o.n}: ${tw(d)}`); for (const [k, w] of [['st', 'may'], ['rg', 'Regen'], ['im', 'blocks'], ['rs', 'resists']]) assert.ok(!o[k] || d.includes(w), o.n + ' ' + k); }
  for (const s of Object.values(SPELLS)) assert.ok(tw(`Tier ${s.lv}, ${s.mp} MP. ${s.d}`) <= 296, s.n); for (const c of CLASSES) for (const l of (c.d || '').split('\n')) assert.ok(tw(l) <= 296, l); }
// Only the journey that came from the finished slot autosaves into it.
{ const a = G(), b = G(); a.flags.ended = b.flags.ended = 1; b.gold = 7; saveTo('save', a); assert.equal(loadFrom('save'), null); saveTo('auto', b); const w = loadFrom('won'); assert.equal(w.gold, 500); w.gold = 9; saveTo('auto', w); assert.equal(loadFrom('won').gold, 9); saveTo('save', b); b.gold = 8; saveTo('auto', b); assert.equal(loadFrom('won').gold, 8); }
// A zone gets more groups of its own foes, and none is larger than the written groups.
{ const { ZONES } = await import('../src/data.js'); assert.ok(ZONES.barrow2.length > 5 && ZONES.barrow2.every(e => e[1].length < 4)); }
// A goal that comes by post stays off the map until the letter is read, and an unread letter stays in the save.
{ const { goal, objective, cond } = await import('../src/story.js'), { tw } = await import('../src/gfx.js'), a = G(); a.flags.ship = a.mail = 1; assert.notEqual(goal(a), objective(a)); assert.ok(cond(a, 'ship&mail'), 'a rat hands over a letter only while one waits'); assert.ok(tw(goal(a)) <= 296); assert.equal(decode(encode(a)).mail, 1); a.mail = 0; assert.equal(goal(a), objective(a)); assert.ok(!cond(a, 'ship&mail') && cond(a, 'ship&!mail')); assert.equal(decode(encode(a)).mail, 0); }
// A single cure takes only its own ailment, and a letter keeps the count.
{ const { applyEffect } = await import('../src/core.js'), { ITEMS } = await import('../src/data.js'), a = G(), c = a.party[0], ev = []; c.st = { poison: 99, mute: 4 }; applyEffect(null, ev, c, ITEMS[15].u, [c], 0); assert.deepEqual(c.st, { mute: 4 }); applyEffect(null, ev, c, ITEMS[15].u, [c], 0); assert.equal(ev[ev.length - 1].e, 'miss'); a.inv[15] = 3; assert.equal(decode(encode(a)).inv[15], 3); }
// Old claws never make a Monk weaker than bare hands, and good claws still help.
{ const { derive } = await import('../src/core.js'), m = newChar(2, 'M'); m.lv = 19; const atk = w => derive({ ...m, eq: [w, 0, 0, 0, 0] }).atk; assert.equal(atk(108), atk(0)); assert.ok(atk(119) > atk(0)); m.lv = 5; assert.ok(atk(108) > atk(0)); }
console.log('rules ok');
