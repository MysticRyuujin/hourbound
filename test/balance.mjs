// Balance simulator: plays each stage of the game with a simple but sensible party AI.
import { ITEMS, SPELLS, ZONES, MON, expFor, CLASSES, monStats } from '../src/data.js';
import { newChar, newBattle, playRound, alive, maxHp, maxMp, canEquip, canLearn, derive, mpCost, doRewind, rewards, gainXp, base } from '../src/core.js';
import { ai } from './ai.mjs';
export function outfit(c, budget, maxSpell) {
  const val = (i) => (i.a || 0) * 2 + (i.f || 0) * 2 + (i.g || 0) * 3 + (i.r || 0) * .5;
  for (let s = 0; s < 5; s++) { let best = 0; for (const id in ITEMS) { const i = ITEMS[id]; if (+id < 100 || !i.p || i.s != s || i.p > budget || !canEquip(c, id)) continue; if (s == 0 && base(c) >= 3 && base(c) < 5 && !i.g) continue; if (!best || val(i) > val(ITEMS[best])) best = +id; } c.eq[s] = best; }
  c.sp = Object.keys(SPELLS).map(Number).filter(i => canLearn(c, i) && SPELLS[i].lv <= maxSpell);
}
export function fight(party, ids, opt, inv) {
  const b = newBattle(party, ids, opt); b.inv = inv;
  while (b.round < 80 && b.party.some(alive) && b.foes.some(alive)) { for (const _ of playRound(b, ai(b, !opt.boss)));  if (!b.party.some(alive) && b.rewind) doRewind(b); }
  return b;
}
// Level, gear and spells are those of real play: the play bot at the dungeon door, plus one level. The budget is the price limit of one piece of gear.
const STAGES = [ // name, level, gear budget, spell level, zones, fights, boss, hours, promoted
  ['Observatory', 4, 60, 2, ['obs1', 'obs2'], 9, 'corvane', [], 0],
  ['Saltmere', 6, 200, 2, ['east'], 3, 'brinejaw', [], 0],
  ['Mire', 9, 270, 3, ['mire1', 'mire2'], 9, 'bogmaw', [], 0],
  ['Barrow', 13, 500, 3, ['barrow1', 'barrow2'], 12, 'mourne', [], 0],
  ['Cinder', 17, 950, 4, ['cinder1', 'cinder2'], 12, 'solgarr', [0], 0],
  ['Frostfang', 21, 2500, 5, ['frost'], 10, 'rimewarden', [0, 1], 0],
  ['Trial', 25, 4000, 6, ['trial'], 8, 'hourwyrm', [0, 1], 0],
  ['Sunken', 28, 4300, 6, ['sunken1', 'sunken2'], 12, 'thalassa', [0, 1], 1],
  ['Tower', 31, 6400, 7, ['tower1', 'tower2'], 12, 'nyxathor', [0, 1, 2], 1],
  ['Thirteenth', 35, 8000, 7, ['void1', 'void2'], 12, 'odile+thirteenth', [0, 1, 2, 3], 1],
];
const PARTIES = { standard: [0, 1, 3, 4], brawn: [0, 2, 2, 3], magic: [0, 5, 3, 4], odd: [1, 2, 5, 5], casters: [2, 3, 4, 5] };
if (process.argv[1].endsWith('balance.mjs')) for (const [pn, cl] of Object.entries(PARTIES)) {
  console.log('==', pn);
  for (const [n, lv, bud, sl, zones, fights, boss, hours, pro] of STAGES) {
    const N = 60; let wipes = 0, bossWin = 0, rounds = 0, hpLeft = 0, bossR = 0, xp = 0, gold = 0, dead = 0, pot = 0, reached = 0;
    for (let k = 0; k < N; k++) {
      const p = cl.map(c => { const x = newChar(c, 'x'); x.lv = lv; if (pro) x.cls += 6; outfit(x, bud, sl); x.hp = maxHp(x); x.mp = maxMp(x); return x; });
      const inv = lv < 10 ? { 1: 15, 6: 2 } : { 1: 12, 2: 12, 6: 4, 4: 3 }; const pot0 = (inv[1] || 0) + (inv[2] || 0); let ok = 1;
      for (let f = 0; f < fights && ok; f++) {
        const zt = ZONES[zones[Math.floor(f * zones.length / fights)]]; let r = Math.random() * zt.reduce((s, e) => s + e[0], 0); const e = zt.find(e => (r -= e[0]) < 0);
        const b = fight(p, e[1], { hours, rewind: lv > 5 }, inv); rounds += b.round / fights;
        if (!p.some(alive)) { wipes++; ok = 0; break; }
        const w = rewards(b); xp += w.xp; gold += w.g;
        p.forEach(c => { c.st = {}; if (alive(c) && c.hp < maxHp(c) * .5) { const i = inv[1] ? 1 : inv[2] ? 2 : 0; if (i) { inv[i]--; c.hp = Math.min(maxHp(c), c.hp + ITEMS[i].u.p); } } });
      }
      if (!ok) continue; reached++;
      hpLeft += p.reduce((s, c) => s + c.hp / maxHp(c), 0) / 4; pot += pot0 - (inv[1] || 0) - (inv[2] || 0);
      p.forEach(c => { c.hp = maxHp(c); c.mp = maxMp(c); }); // altar before the boss
      let win = 1, r = 0; for (const [i, bo] of boss.split('+').entries()) { if (i) p.forEach(c => { c.hp = Math.max(c.hp, Math.floor(maxHp(c) * .8)); c.mp = Math.max(c.mp, Math.floor(maxMp(c) * .7)); c.st = {}; }); const b = fight(p, [bo], { hours, rewind: lv > 5, boss: 1 }, inv); r += b.round; if (!p.some(alive) || b.foes.some(alive)) { win = 0; break; } }
      bossWin += win; bossR += r; if (win) dead += p.filter(c => !alive(c)).length;
    }
    console.log(n.padEnd(12), 'L' + lv, 'wipe', (wipes / N * 100).toFixed(0) + '%', 'rnds', (rounds / N).toFixed(1), 'hp@boss', (hpLeft / reached * 100).toFixed(0) + '%', 'pots', (pot / reached).toFixed(0), '| boss win', (bossWin / reached * 100).toFixed(0) + '%', 'rnds', (bossR / reached).toFixed(1), 'KO', (dead / Math.max(1, bossWin)).toFixed(1), '| xp/run', Math.round(xp / N), 'need', expFor(lv + 3) - expFor(lv), 'gold', Math.round(gold / N));
  }
}
