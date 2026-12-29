// Save slots, the ending, the letter dialog, Rewind and villagers, in the real page. One run has the sandbox and one has localStorage.
import assert from 'node:assert/strict'; import { boot } from './cdp.mjs';
const out = process.argv[2];
async function page(disk) {
  const { D, step, tap, screen, until, idle, begin, face, walk, seen } = window.__T, U = window.__U, box = document.getElementById('box'), r = {}, F = () => window.__F, G = () => F().G;
  const ask = async () => { if (!box.hidden) { box.querySelectorAll('button')[1].click(); await step(2); } await tap('a'); };
  const title = async () => { if (!await seen(() => screen().includes('New journey'))) throw Error('no title: ' + screen()); return screen().split(' | ').filter(s => s != '=>' && !s.startsWith('build ')).slice(1, -1); };
  const pick = async name => { const rows = await title(), old = F(); await tap('down', rows.indexOf(name)); await tap('a'); if (!await seen(() => F() != old && !F().debug.busy)) throw Error('did not load ' + name); return { map: G().map, gold: G().gold, ended: !!G().flags.ended }; };
  const save = async () => { await tap('menu'); await tap('down', 7); await tap('a'); const t = []; while (box.hidden && !/=>/.test(screen())) { t.push(screen()); await tap('a'); } await idle('b'); return /Saved\./.test(t.join()) ? 'saved' : /blocks saves/.test(t.join()) ? 'blocked' : t.join(); };
  const slot = k => { try { const s = localStorage.getItem('hourbound.' + k); return s && D.decode(s); } catch { } };
  await begin(); G().gold = 500;

  F().debug.place('delver', 0); r.delver = [!!F().canSave(), F().canExit(), F().canCamp()];
  const inn = F().debug.npcs.find(n => n.shop == 'inn'); face(inn.x, inn.y); await tap('a'); await idle(); r.inn = { gold: G().gold, map: D.decode(F().debug.last).map };
  r.save1 = await save();
  if (disk) { const set = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw Error('full'); }; G().gold = 777; r.save2 = await save(); F().quit(); r.afterFail = await pick('Continue'); Storage.prototype.setItem = set; G().gold = 440; await save(); }

  await tap('menu'); await tap('down', 6); await tap('a'); await tap('down', 2); await tap('a'); if (!await seen(() => !box.hidden)) throw Error('no letter: ' + screen());
  const clip = v => Object.defineProperty(navigator, 'clipboard', { value: v, configurable: true }), exec = document.execCommand; r.copy = [];
  for (const [e, c] of [[() => true], [() => false, { writeText: async () => { } }], [() => false, { writeText: async () => { throw Error('denied'); } }], [() => false], [() => { throw Error('none'); }]]) { document.execCommand = e; clip(c); box.querySelector('i').textContent = ''; box.querySelector('button').click(); await new Promise(q => setTimeout(q, 30)); r.copy.push(box.querySelector('i').textContent); }
  document.execCommand = exec; r.letter = D.decode(box.querySelector('textarea').value).map; box.querySelectorAll('button')[1].click(); await step(2); await idle('b');

  F().debug.place('vesper', 0); let n; if (!await seen(() => n = F().debug.npcs.find(n => n.mvg), 60000)) throw Error('nobody walks');
  const to = [n.tx, n.ty]; n.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[n.dir]; await seen(() => !n.mvg); r.villager = [[n.x, n.y], to];
  r.steps = []; for (const n of [13, 20]) { F().debug.place('world', 0, [41, 49, 'right']); G().mode = 'walk'; await step(4); U.press('right'); await step(n); U.release('right'); await seen(() => !F().debug.moving); r.steps.push(G().x - 41); }
  F().debug.place('mire', 0); { const m = F().debug.map, free = i => !F().debug.blocked(i % m.w, i / m.w | 0), i = m.base.findIndex((v, i) => v == 6 && free(i) && m.base[i - 1] < 3 && free(i - 1)), [c, p] = G().party, two = c => Math.ceil(D.maxHp(c) * .02); F().debug.place('mire', 0, [i % m.w - 1, i / m.w | 0, 'right']); c.hp = D.maxHp(c); p.hp = D.maxHp(p); p.st.poison = 99; G().steps = 3; const ne = window.__noenc; window.__noenc = 1; await step(4); U.press('right'); await step(13); U.release('right'); await seen(() => !F().debug.moving); window.__noenc = ne; delete p.st.poison; r.bog = [D.maxHp(c) - c.hp, two(c), D.maxHp(p) - p.hp, 2 * two(p)]; }

  const fight = async back => {
    const s = D.SITES.vesper, rnd = Math.random; let b = null, d = 'down', menu = false, was; F().debug.place('world', 0, [s.x, s.y + 3, 'down']); G().mode = 'walk'; G().inv[50] = 1; G().party.forEach(c => c.hp = 999);
    window.__ai = x => { b = x; was = x.back; Math.random = rnd; window.__ai = null; x.foes.forEach(u => u.hp = u.mhp = 9999); return x.party.map(() => ({ k: 'guard' })); };
    Math.random = () => back < 0 ? .99 : .01; window.__noenc = 0; for (let i = 0; i < 300 && !b && !F().debug.busy; i++) { await walk(d); d = d == 'down' ? 'up' : 'down'; } window.__noenc = 1; Math.random = rnd;
    if (!await seen(() => b && b.round == 1 && /Rewind/.test(screen()))) throw Error('no second round: ' + screen());
    for (let i = 0; i < 8 && !/=> \| Rewind/.test(screen()); i++) await tap('down'); await tap('a'); await tap('up'); await tap('a'); const again = await seen(() => /You strike first!|Ambush!/.test(screen()), 400), text = again && screen().match(/You strike first!|Ambush!/)[0];
    for (let i = 0; i < 4000 && b.round == 0; i++) { const s = screen(); if (/Fight/.test(s)) menu = true; if (/=>/.test(s)) await tap('a'); else await step(1); }
    const res = { was, text, menu, round: b.round, rewind: b.rewind, guard: b.party.some(u => u.guard), hp: Math.min(...b.party.map(c => c.hp)) };
    b.foes.forEach(u => u.hp = 1); await idle(); G().party.forEach(c => c.hp = Math.min(c.hp, D.maxHp(c))); return res;
  };
  r.strike = await fight(1); r.ambush = await fight(-1);

  F().debug.place('void', 4); G().gold = 4242; const [bx, by] = F().debug.map.boss; face(bx, by); window.__ai = b => { b.foes.forEach(u => u.hp = 1); b.party.forEach(c => c.hp = 999); return b.party.map(() => ({ k: 'fight', t: b.foes[0] })); };
  await tap('a'); for (let i = 0; i < 30000 && !screen().includes('New journey'); i++) { if (!box.hidden) { r.endLetter = [box.querySelector('p').textContent, !!D.decode(box.querySelector('textarea').value).flags.ended]; box.querySelectorAll('button')[1].click(); await step(2); } else await tap('a'); }
  window.__ai = null; r.rows = await title(); r.disk = disk && { save: slot('save')?.map, won: !!slot('won')?.flags.ended };
  r.cont = await pick('Continue'); F().quit(); r.won = await pick('After the end'); F().quit(); r.foot = await pick('Last footprint'); F().quit(); r.rows2 = await title();
  return r;
}
for (const disk of [false, true]) {
  const T = await boot({ sandbox: !disk }), { f } = T; await T.page.mouse.click(480, 300); await f.evaluate(() => { window.__noenc = 1; }); await T.load('drive.mjs');
  const r = await f.evaluate(page, disk), mode = disk ? 'disk' : 'sandbox'; if (out) await T.shot(`${out}/title_${mode}.png`);
  assert.deepEqual(r.delver, [true, true, false], 'Delver Hold lets the party save and use Exit');
  assert.deepEqual(r.inn, { gold: 440, map: 'delver' }, 'the bunks keep an autosave');
  assert.equal(r.save1, disk ? 'saved' : 'blocked');
  if (disk) { assert.equal(r.save2, 'blocked'); assert.deepEqual(r.afterFail, { map: 'delver', gold: 777, ended: false }, 'a save that failed on disk still loads from memory'); }
  assert.deepEqual(r.copy, ['Copied.', 'Copied.', 'Select the text and copy it by hand.', 'Select the text and copy it by hand.', 'Select the text and copy it by hand.']); assert.equal(r.letter, 'delver');
  assert.deepEqual(r.villager[0], r.villager[1], 'the villager arrives on its tile');
  assert.deepEqual(r.steps, [1, 2], 'a key press of 13 frames moves one tile, and one of 20 frames moves two');
  assert.ok(r.bog[1] > 0 && r.bog[0] == r.bog[1] && r.bog[2] == r.bog[3], 'a step on a marsh tile takes 2% of max HP, and poison takes 2% more on the fourth step');
  assert.deepEqual(r.strike, { was: 1, text: 'You strike first!', menu: true, round: 1, rewind: false, guard: false, hp: 999 }, 'a rewind repeats the first strike');
  assert.deepEqual({ ...r.ambush, hp: 0 }, { was: -1, text: 'Ambush!', menu: false, round: 1, rewind: false, guard: false, hp: 0 }, 'a rewind repeats the ambush');
  assert.deepEqual(r.rows, ['Continue', 'Last footprint', 'After the end', 'New journey', 'Letter', 'How to play', 'Options']); assert.deepEqual(r.rows2, r.rows);
  if (disk) { assert.equal(r.endLetter, undefined, 'no letter when the save works'); assert.deepEqual(r.disk, { save: 'delver', won: true }); } else assert.deepEqual(r.endLetter, ['This browser blocks saves. Copy this letter to keep the finished journey.', true]);
  assert.deepEqual(r.cont, { map: 'delver', gold: 440, ended: false }, 'Continue loads the journey in progress');
  assert.ok(r.won.map == 'castle' && r.won.gold > 4242 && r.won.ended, 'After the end loads the finished journey');
  assert.equal(r.foot.ended, false, 'the last footprint is not the finished journey');
  assert.deepEqual(T.errors, []); await T.end(); console.log('state ok', mode);
}
