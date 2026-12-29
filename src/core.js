// Rules without any rendering: party maths and battle resolution. Shared by the game and the balance simulator.
import { CLASSES, SPELLS, ITEMS, MON, STEAL, STEALS, monStats, expFor, MAXLV } from './data.js';

export const rnd = n => Math.floor(Math.random() * n);
const vary = () => .88 + Math.random() * .24;
export const AILMENTS = ['poison', 'blind', 'mute', 'sleep', 'slow', 'stop'];

export const base = c => c.cls % 6;
export const skillOf = c => CLASSES[base(c)].sk;
export const promoted = c => c.cls >= 6;
export const stat = (c, k) => { const [a, g] = CLASSES[base(c)][k]; return Math.floor(a + g * (c.lv - 1) + (promoted(c) ? 3 + c.lv * .08 : 0)); };
export function newChar(cls, name) {
  const eq = CLASSES[cls].eq, c = { cls, name, lv: 1, xp: 0, eq: [eq[0], 0, eq[1], 0, 0], sp: [...(CLASSES[cls].sp || [])], st: {} };
  c.hp = maxHp(c); c.mp = maxMp(c);
  return c;
}
export const maxHp = c => Math.min(999, stat(c, 'hp') + (promoted(c) ? 20 : 0));
export const maxMp = c => { const [a, g] = CLASSES[base(c)].mp; return a ? Math.floor(a + g * (c.lv - 1)) : promoted(c) && (CLASSES[c.cls].w || CLASSES[c.cls].b) ? Math.floor(c.lv * 1.2) : 0; };
const eqs = c => c.eq.map(i => ITEMS[i]).filter(Boolean);
const sum = (c, k) => eqs(c).reduce((s, i) => s + (i[k] || 0), 0);
export function derive(c) {
  const str = stat(c, 'str'), w = ITEMS[c.eq[0]], monk = base(c) == 2;
  return {
    // The bare hands of a Monk grow faster than their skill with a weapon. A weapon never gives less attack than bare hands.
    atk: str + sum(c, 'a') + (monk ? Math.max(Math.floor(c.lv * .8 + 3), Math.floor(c.lv * 1.3 + 3) - (w?.a || 0)) : 0),
    def: Math.floor(stat(c, 'vit') / 2 + sum(c, 'f')),
    mag: stat(c, 'mag') + sum(c, 'g'),
    mdef: Math.floor(stat(c, 'mag') / 2 + stat(c, 'vit') / 4 + sum(c, 'r')),
    agi: stat(c, 'agi') + sum(c, 'g2'),
    crit: 4 + (base(c) == 1 ? 14 : 0) + (monk ? 4 : 0) + sum(c, 'c'),
    hits: monk ? 2 : 1, bow: w?.i == 7, el: w?.el || '', wst: w?.st,
    r: eqs(c).map(i => i.rs || '').join(''), im: eqs(c).flatMap(i => i.im || []), regen: sum(c, 'rg'),
  };
}
export const canEquip = (c, id) => !!(ITEMS[id].m & (1 << base(c)));
export const canLearn = (c, id) => SPELLS[id].lv <= (id < 20 ? CLASSES[c.cls].w : CLASSES[c.cls].b);
export function gainXp(c, xp) {
  if (c.lv >= MAXLV) return 0;
  c.xp += xp; let n = 0;
  while (c.lv < MAXLV && c.xp >= expFor(c.lv + 1)) { const h = maxHp(c), m = maxMp(c); c.lv++; n++; c.hp += maxHp(c) - h; c.mp += maxMp(c) - m; }
  return n;
}

// ---- Battle ----
// The Hour dial turns once per round through the Hours that the party has restored. It affects both sides.
export const HOURS = ['Dusk', 'Noon', 'Dawn', 'Midnight'];
export const HOUR_TIP = ['Dark and ailments +', 'Weapons and fire +', 'Healing and holy +', 'Spells cost half, crits +'];

export function newBattle(party, ids, { hours = [], rewind = false, boss = false, back = 0, hard = 0 } = {}) {
  const n = {}, tot = {};
  ids.forEach(i => tot[i] = (tot[i] || 0) + 1);
  const foes = ids.map(i => { const s = monStats(i); s.st = {}; s.foe = 1; s.ref = MON[i]; const x = hard ? s.ref.hd || [1.15, 1.06] : s.ref.nd; if (x) { const [h, a] = x; s.hp = s.mhp = Math.round(s.hp * h); s.atk *= a; s.mag *= a; } if (tot[i] > 1) s.n += ' ' + 'ABCDEFGHI'[n[i] = (n[i] ?? -1) + 1]; return s; });
  party.forEach(c => { c.d = derive(c); c.guard = c.cover = 0; });
  // Casters and flyers stand in the back row, and so does the overflow of a large group.
  let front = foes.filter(f => !f.ref.rear); if (!front.length) front = [...foes];
  if (!boss) { front = front.slice(0, foes.length > 3 ? Math.ceil(foes.length / 2) : 3); foes.forEach(f => f.rear = !front.includes(f)); }
  return { party, foes, hours, round: 0, rewind, boss, back, snap: null, foeSnap: null, fled: false, stolen: 0 };
}
export const hourOf = b => b.hours.length ? b.hours[b.round % b.hours.length] : -1;
export const alive = u => u.hp > 0;
// The back row is covered while a foe in front of it stands: weapons do half damage to it and from it.
export const covered = (b, u) => !!u.rear && b.foes.some(f => alive(f) && !f.rear);
export const HEALS = ['heal', 'full', 'revive'];
export const mpCost = (b, sp) => b && hourOf(b) == 3 ? Math.ceil(sp.mp / 2) : sp.mp;
const D = u => u.foe ? { atk: u.atk, def: u.def, mag: u.mag, mdef: u.mdef, agi: u.agi, crit: 3, hits: 1, el: '', r: u.ref.r || '', im: u.ref.boss ? ['sleep', 'stop', 'mute'] : [], regen: 0 } : u.d;
const snapUnit = u => ({ hp: u.hp, mp: u.mp, robbed: u.robbed, tell: u.tell, st: { ...u.st } });
const snapAll = b => ({ p: b.party.map(snapUnit), f: b.foes.map(snapUnit), round: b.round, stolen: b.stolen, foeSnap: b.foeSnap, foeRewound: b.foeRewound, back: b.back, inv: b.inv && { ...b.inv } });
function restore(b, s) {
  b.party.forEach((u, i) => Object.assign(u, s.p[i], { st: { ...s.p[i].st } }));
  b.foes.forEach((u, i) => Object.assign(u, s.f[i], { st: { ...s.f[i].st } }));
  b.round = s.round; b.stolen = s.stolen; b.foeSnap = s.foeSnap; b.foeRewound = s.foeRewound; b.back = s.back;
  if (s.inv) { for (const k in b.inv) delete b.inv[k]; Object.assign(b.inv, s.inv); }
}
export function doRewind(b) { if (!b.rewind || !b.snap) return false; b.rewind = false; restore(b, b.snap); b.snap = null; return true; }

const affinity = (t, el) => !el ? 0 : D(t).r.includes(el) ? -1 : t.foe && (t.ref.w || '').includes(el) ? 1 : 0;
function elemMult(b, target, el) {
  if (!el) return 1;
  let m = 1; const d = D(target), h = hourOf(b);
  if (target.foe && (target.ref.w || '').includes(el)) m *= 1.6;
  if (d.r.includes(el)) m *= .45;
  if (h == 0 && el == 'd' || h == 1 && el == 'f' || h == 2 && el == 'h') m *= 1.5;
  return m;
}
function hurt(b, ev, t, dmg, x) {
  dmg = Math.max(1, Math.round(dmg)); t.hp = Math.max(0, t.hp - dmg);
  ev.push({ e: 'dmg', t, v: dmg, ...x });
  if (t.st.sleep && t.hp) { delete t.st.sleep; ev.push({ e: 'st', t, st: 'sleep', off: 1 }); }
  if (!t.hp) { t.st = {}; ev.push({ e: 'die', t }); }
}
function heal(ev, t, v) { const m = t.foe ? t.mhp : maxHp(t); v = Math.min(Math.round(v), m - t.hp); t.hp += v; ev.push({ e: 'heal', t, v }); }
function inflict(b, ev, t, st, chance) {
  if (!alive(t)) return;
  if (hourOf(b) == 0) chance *= 1.3;
  if (D(t).im.includes(st) || Math.random() > chance * (t.foe ? t.ref.boss && st != 'poison' ? .5 : 1 : .8)) return ev.push({ e: 'miss', t });
  t.st[st] = st == 'sleep' ? 2 + rnd(2) : st == 'stop' ? 2 : st == 'poison' ? 99 : 4;
  ev.push({ e: 'st', t, st });
}
function strike(b, ev, u, t, p = 1, x = {}) {
  const a = D(u), d = D(t), hits = a.hits * (u.st.haste ? 2 : 1), hr = hourOf(b);
  for (let i = 0; i < hits && alive(t); i++) {
    let hit = .96 - Math.max(0, d.agi - a.agi) * .004; if (u.st.blind) hit *= .5; if (x.sure) hit = 1;
    if (Math.random() > hit) { ev.push({ e: 'miss', t }); continue; }
    const crit = Math.random() * 100 < a.crit + (hr == 3 ? 12 : 0), def = d.def * (t.st.ward ? 1.5 : 1);
    let dmg = a.atk * a.atk / (a.atk + def) * p * vary() * elemMult(b, t, a.el);
    if (a.hits > 1) dmg *= .6;
    if (crit) dmg *= 1.9; if (hr == 1) dmg *= 1.25; if (t.guard) dmg *= x.tell ? .3 : .5; if (t.cover) dmg *= .6; if (!a.bow && (covered(b, t) || covered(b, u))) dmg *= .5; if (u.st.slow) dmg *= .5;
    hurt(b, ev, t, dmg, { crit, a: 'hit', el: a.el, aff: affinity(t, a.el) });
    const st = x.st || a.wst; if (st && alive(t)) inflict(b, ev, t, st, x.sc || .25);
  }
}
const magic = (u, p, foe) => foe ? p * (4 + u.mag * .62) : p * (12 + D(u).mag) / 22;
function spellHit(b, ev, u, t, s, foe, n) {
  const d = D(t), pow = s.flat ? s.p * 1.4 : magic(u, s.p, foe);
  let dmg = pow * (60 / (60 + d.mdef)) * vary() * elemMult(b, t, s.el);
  if (t.guard) dmg *= s.tell ? .3 : .7; if (t.st.ward) dmg *= .75;
  hurt(b, ev, t, dmg, { a: s.a, el: s.el, aff: affinity(t, s.el) });
}
const live = l => l.filter(alive);
const pick = l => l[rnd(l.length)];
// Foes prefer the front of the line, as in the old days.
const pickParty = l => { const w = l.map((u, i) => 8 - i * 1.5), s = w.reduce((a, c) => a + c, 0); let r = Math.random() * s; return l[Math.max(0, w.findIndex(v => (r -= v) < 0))]; };

export function applyEffect(b, ev, u, s, targets, foe) {
  if (s.a) ev.push({ e: 'fx', a: s.a, ts: targets, u });
  for (const t of targets) {
    if (t.foe && t.ref.un && HEALS.includes(s.k)) { // Healing burns the undead.
      if (s.k == 'heal') spellHit(b, ev, u, t, { p: Math.min(s.p, 150) * (s.lv ? .6 : .3), el: 'h', a: 'holy', flat: !s.lv });
      else if (t.ref.boss) ev.push({ e: 'miss', t }); else { t.hp = 0; ev.push({ e: 'die', t, doom: 1 }); }
      continue;
    }
    if (s.k == 'scan') { t.seen = 1; ev.push({ e: 'scan', t }); }
    else if (s.k == 'dmg') { if (alive(t)) spellHit(b, ev, u, t, s, foe); }
    else if (s.k == 'drain') { const h = t.hp; spellHit(b, ev, u, t, s, foe); heal(ev, u, (h - t.hp) * .6); }
    else if (s.k == 'heal') { if (alive(t)) heal(ev, t, (s.n && s.lv ? s.p * (18 + D(u).mag) / 28 : s.p) * vary() * (b && hourOf(b) == 2 ? 1.5 : 1)); }
    else if (s.k == 'full') { heal(ev, t, 9999); t.mp = maxMp(t); }
    else if (s.k == 'mp') { const v = Math.min(s.p, maxMp(t) - t.mp); t.mp += v; ev.push({ e: 'mp', t, v }); }
    else if (s.k == 'cure') { const had = s.c.filter(k => t.st[k]); had.forEach(k => delete t.st[k]); ev.push(had.length ? { e: 'cure', t } : { e: 'miss', t, m: 'No effect' }); }
    else if (s.k == 'revive') { if (!alive(t)) { t.hp = Math.max(1, Math.floor(maxHp(t) * s.p)); t.st = {}; ev.push({ e: 'rev', t, v: t.hp }); } else ev.push({ e: 'miss', t }); }
    else if (s.k == 'buff') { t.st[s.st] = 5; ev.push({ e: 'st', t, st: s.st }); }
    else if (s.k == 'status') inflict(b, ev, t, s.st, s.p);
    else if (s.k == 'kill') { if (!t.ref?.boss && Math.random() < s.p) { t.hp = 0; ev.push({ e: 'die', t, doom: 1 }); } else ev.push({ e: 'miss', t }); }
  }
}
// A covering Knight steps in front of a weapon blow that is aimed at an ally.
function shielded(b, ev, t) {
  const k = b.party.find(c => c.cover && alive(c) && !c.st.sleep && !c.st.stop);
  if (!k || k == t) return t; ev.push({ e: 'cover', t: k }); return k;
}
function steal(b, ev, u, t) {
  const say = m => ev.push({ e: 'msg', m });
  if (t.robbed) return say('Nothing left.');
  if (Math.random() > Math.max(.4, Math.min(.95, .7 + (D(u).agi - t.agi) * .01))) return say('Failed.');
  t.robbed = 1; const l = STEALS.find(s => t.ref.lv < s[0])[1], id = t.ref.boss ? STEAL[t.id] : Math.random() < .5 ? pick(l) : 0;
  if (id) { b.inv[id] = Math.min(99, (b.inv[id] || 0) + 1); ev.push({ e: 'steal', t, m: `Stole ${ITEMS[id].n}.` }); }
  else if (t.ref.boss) say('Nothing to steal.');
  else { const g = t.g; b.stolen += g; ev.push({ e: 'steal', t, m: `Stole ${g} gold.` }); }
}
// A weapon blow of a foe. A Knight who covers strikes back.
function blow(b, ev, u, p, x) {
  const t = shielded(b, ev, pickParty(live(b.party))); strike(b, ev, u, t, p, x);
  if (t.cover && alive(t) && alive(u)) { ev.push({ e: 'cover', t, m: 'Counter' }); strike(b, ev, t, u, .8); }
}
// Strong bosses make a last stand when their HP is low: every other round they act once more.
const lastStand = u => u.ref.boss && u.ref.lv > 8 && u.hp < u.mhp / 3;
function foeAct(b, ev, u) {
  const targets = live(b.party); if (!targets.length) return;
  if (lastStand(u) && !u.rage) { u.rage = 1; ev.push({ e: 'msg', m: `${u.n} is enraged.` }); }
  // Every third round, the boss gives up one action to ready a heavy move. It uses the move in the next round, and Guard blocks most of it.
  if (u.ref.tell && !u.tell && b.round % 3 == 1) { u.tell = 1; ev.push({ e: 'charge', u, m: `${u.n} readies ${u.ref.tell.n}.\nGuard!` }); return; }
  let r = Math.random(), act = null;
  for (const [c, a] of u.ref.ab) if ((r -= c) < 0) { act = a; break; }
  if (u.tell && b.round % 3 == 2) { u.tell = 0; act = { ...u.ref.tell, p: u.ref.tell.p * 3, tell: 1 }; }
  if (act && u.st.mute && !act.k.startsWith('phys')) act = null;
  if (u.ref.rewind && !b.foeRewound && u.hp < u.mhp * .35 && b.foeSnap) {
    b.foeRewound = 1; const s = Math.max(0, b.foeSnap[0] - u.hp); u.hp += s; ev.push({ e: 'msg', m: 'Odile rewinds time.' }, { e: 'fx', a: 'rewind', ts: [u], u }, { e: 'heal', t: u, v: s }); return;
  }
  if (!act) { ev.push({ e: 'act', u, m: '' }); return blow(b, ev, u); }
  ev.push({ e: 'act', u, m: act.n });
  if (act.k == 'phys') blow(b, ev, u, act.p, act);
  else if (act.k == 'physall') targets.forEach(t => strike(b, ev, u, t, act.p, act));
  else if (act.k == 'mheal') { const t = live(b.foes).sort((x, y) => x.hp / x.mhp - y.hp / y.mhp)[0]; ev.push({ e: 'fx', a: 'heal', ts: [t], u }); heal(ev, t, u.mag * act.p); }
  else if (act.k == 'mbuff') { u.st.haste = 3; ev.push({ e: 'fx', a: 'buff', ts: [u], u }, { e: 'st', t: u, st: 'haste' }); }
  else applyEffect(b, ev, u, act, act.t == 'A' ? targets : [pick(targets)], 1);
}
// cmds[i]: { k: 'fight'|'magic'|'item'|'guard'|'flee', id, t } where t is a unit. Yields one event list per action.
export function* playRound(b, cmds) {
  b.snap = snapAll(b); if (b.back == -1) cmds = []; // In an ambush, the party has no orders.
  if (b.foes[0].ref.rewind && b.round % 3 == 0) b.foeSnap = b.foes.map(f => f.hp);
  b.party.forEach((u, i) => { u.guard = cmds[i]?.k == 'guard'; u.cover = cmds[i]?.k == 'cover'; });
  const order = [];
  if (b.back != -1) b.party.forEach((u, i) => alive(u) && order.push([D(u).agi * (.7 + Math.random() * .6) + (cmds[i]?.k == 'item' ? 99 : 0), u, cmds[i]]));
  if (b.back != 1) b.foes.forEach(u => { if (alive(u)) for (let i = 0; i < (u.ref.acts || 1) + (lastStand(u) && b.round % 2 ? 1 : 0); i++) order.push([u.agi * (.7 + Math.random() * .6), u]); });
  order.sort((x, y) => y[0] - x[0]);
  b.back = 0;
  for (const [, u, c] of order) {
    if (!alive(u) || !live(b.party).length || !live(b.foes).length || b.fled) continue;
    const ev = [];
    if (u.st.sleep || u.st.stop) { ev.push({ e: 'skip', u, st: u.st.stop ? 'stop' : 'sleep' }); yield ev; continue; }
    if (u.foe) foeAct(b, ev, u);
    else if (c) {
      // When the chosen foe has fallen, a weapon blow goes to the front row. A bow or a spell goes to the back row, which a weapon hurts less.
      const pickT = (side, far) => { if (c.t && alive(c.t) && !!c.t.foe == side) return c.t; const l = live(side ? b.foes : b.party), r = l.filter(f => side && covered(b, f) == !!far); return pick(r.length ? r : l); };
      if (c.k == 'fight') { const f = u.st.focus; delete u.st.focus; ev.push({ e: 'act', u, atk: 1, m: '' }); strike(b, ev, u, pickT(true, D(u).bow), f ? 2.5 : 1, { sure: f }); }
      else if (c.k == 'cover') ev.push({ e: 'act', u, m: 'Cover', still: 1 });
      else if (c.k == 'focus') { ev.push({ e: 'act', u, m: 'Focus', cast: 1 }, { e: 'fx', a: 'buff', ts: [u], u }, { e: 'st', t: u, st: 'focus' }); u.st.focus = 99; }
      else if (c.k == 'steal') { const t = pickT(true, D(u).bow); ev.push({ e: 'act', u, m: 'Steal' }); steal(b, ev, u, t); strike(b, ev, u, t, u.cls > 5 ? 1 : .6); }
      else if (c.k == 'guard') ev.push({ e: 'act', u, m: 'Guard', still: 1 });
      else if (c.k == 'flee') {
        ev.push({ e: 'act', u, m: 'Flee', still: 1 });
        const f = live(b.foes), avg = f.reduce((s, x) => s + x.agi, 0) / f.length;
        if (!b.boss && Math.random() < .45 + (D(u).agi - avg) * .015 + (base(u) == 1 ? .25 : 0)) { b.fled = true; ev.push({ e: 'fled' }); } else ev.push({ e: 'msg', m: "Can't escape." });
      } else {
        const s = c.k == 'magic' ? SPELLS[c.id] : ITEMS[c.id].u;
        if (c.k == 'magic') {
          if (u.st.mute) { ev.push({ e: 'act', u, m: SPELLS[c.id].n, cast: 1 }, { e: 'msg', m: 'Silenced.' }); yield ev; continue; }
          const cost = mpCost(b, s); if (u.mp < cost) { ev.push({ e: 'act', u, m: s.n, cast: 1 }, { e: 'msg', m: 'Not enough MP.' }); yield ev; continue; }
          u.mp -= cost;
        } else { if (!b.inv[c.id]) { ev.push({ e: 'act', u, m: ITEMS[c.id].n, cast: 1 }, { e: 'msg', m: 'None left.' }); yield ev; continue; } if (!--b.inv[c.id]) delete b.inv[c.id]; }
        ev.push({ e: 'act', u, m: c.k == 'magic' ? s.n : ITEMS[c.id].n, cast: 1 });
        if (s.k == 'smoke') { if (b.boss) ev.push({ e: 'msg', m: 'No effect.' }); else { b.fled = true; ev.push({ e: 'fled' }); } }
        else {
          const undead = c.t?.foe && HEALS.includes(s.k) && live(b.foes).filter(f => f.ref.un);
          const ts = undead ? s.t == 'A' ? undead : undead.length ? [undead.includes(c.t) ? c.t : pick(undead)] : [] : s.t == 'E' ? live(b.foes) : s.t == 'e' ? [pickT(true, 1)] : s.t == 'A' ? live(b.party) : [s.k == 'revive' ? c.t : pickT(false)];
          applyEffect(b, ev, u, s, ts, 0);
        }
      }
    }
    yield ev;
  }
  const ev = [];
  for (const u of [...b.party, ...b.foes]) if (alive(u) && !b.fled) {
    if (u.st.poison) hurt(b, ev, u, (u.foe ? u.mhp * (u.ref.boss ? .015 : .08) : maxHp(u) * .05), { a: 'poison' });
    if (alive(u) && D(u).regen) heal(ev, u, maxHp(u) * D(u).regen / 100);
    for (const k in u.st) if (u.st[k] < 99 && --u.st[k] <= 0) { delete u.st[k]; if (k != 'ward' && k != 'haste') ev.push({ e: 'st', t: u, st: k, off: 1 }); }
  }
  b.round++;
  if (ev.length) yield ev;
}
export function rewards(b) {
  let xp = 0, g = 0; b.foes.forEach(f => { xp += f.xp; g += f.g; });
  return { xp, g };
}
