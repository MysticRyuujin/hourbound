// A simple but sensible party AI, shared by the simulator and the bot.
import { SPELLS } from '../src/data.js';
import { alive, covered, skillOf, maxHp, maxMp, mpCost, base } from '../src/core.js';
export function ai(b, conserve) {
  const L = b.party.filter(alive), foes = b.foes.filter(alive), hurt = [...L].sort((x, y) => x.hp / maxHp(x) - y.hp / maxHp(y));
  const total = foes.reduce((s, f) => s + f.hp, 0); let healed = 0, revd = 0;
  return b.party.map(u => {
    if (!alive(u)) return null;
    const can = u.sp.filter(i => mpCost(b, SPELLS[i]) <= u.mp && SPELLS[i].k != 'exit'), dead = b.party.find(x => !alive(x));
    if (dead && !revd) { const r = can.filter(i => SPELLS[i].k == 'revive').pop(); if (r != null) { revd = 1; return { k: 'magic', id: r, t: dead }; } if (b.inv[6]) { revd = 1; return { k: 'item', id: 6, t: dead }; } }
    const low = hurt[healed];
    const thr = b.boss ? .55 : .4;
    if (low && low.hp < maxHp(low) * thr) {
      const allLow = L.filter(x => x.hp < maxHp(x) * .6).length >= 3;
      const h = can.filter(i => SPELLS[i].k == 'heal' && (SPELLS[i].t == 'A') == allLow).pop() ?? can.filter(i => SPELLS[i].k == 'heal').pop();
      if (h != null) { healed += SPELLS[h].t == 'A' ? 4 : 1; return { k: 'magic', id: h, t: low }; }
      const p = b.inv[2] ? 2 : b.inv[1] ? 1 : 0; if (p && low.hp < maxHp(low) * .35 && base(u) != 2) { healed++; return { k: 'item', id: p, t: low }; }
    }
    if (foes.some(f => f.tell) && u.hp < maxHp(u) * .65) return { k: 'guard' };
    if (base(u) == 4 || base(u) == 5 && b.boss) {
      const d = can.filter(i => ['dmg', 'drain'].includes(SPELLS[i].k) && (b.boss || !conserve || total > 60 && u.mp > maxMp(u) * .2)).map(i => { const s = SPELLS[i]; const n = s.t == 'E' ? foes.length : 1; const w = foes[0].ref; return [s.p * n * ((w.w || '').includes(s.el) && s.el ? 1.6 : (w.r || '').includes(s.el) && s.el ? .45 : 1), i]; }).sort((a, c) => c[0] - a[0])[0];
      if (d) return { k: 'magic', id: d[1], t: foes[0] };
    }
    const sk = skillOf(u), prey = foes.find(f => !f.robbed);
    if (sk == 'steal' && prey && (b.boss ? b.round < 3 : foes.length == 1 && b.round == 0)) return { k: 'steal', t: prey };
    if (sk == 'cover' && b.boss && u.hp > maxHp(u) * .6 && L.some(x => x != u && x.hp < maxHp(x) * .45)) return { k: 'cover' };
    if (sk == 'focus' && b.boss && !u.st.focus) return { k: 'focus' };
    return { k: 'fight', t: foes.sort((x, y) => covered(b, x) - covered(b, y) || x.hp - y.hp)[0] };
  });
}
