// Players must get only what the picture shows: text, windows, the cursor, and the tiles in view.
(() => {
  const U = () => window.__U, F = () => window.__F, W = 128, DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const ch = new MessageChannel(); let res = null; ch.port1.onmessage = () => { const r = res; res = null; if (r) r(); };
  const next = () => new Promise(r => { res = r; ch.port2.postMessage(0); });
  let alive = !!window.__H?.status().alive, frames = window.__H?.status().frames || 0;
  // The field counts its own time, so a step that moves that count proves that the field still runs.
  const step = async (n = 1) => { while (n-- > 0) { const f = F(), t = f ? f.G.time : -1; U().start.step(); await next(); alive = !!f && f === F() && f.G.time != t; frames++; } };
  const idle = () => alive && !F().debug.busy && !F().debug.moving;
  const box = () => document.getElementById('box'), boxOpen = () => !!box() && !box().hidden;
  const tint = new WeakMap();
  const rgbOf = cv => { let h = tint.get(cv); if (h === undefined) { h = null; try { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, n = {}; for (let i = 0; i < d.length; i += 4) if (d[i + 3] == 255) { const k = d[i] << 16 | d[i + 1] << 8 | d[i + 2]; n[k] = (n[k] || 0) + 1; } const b = Object.keys(n).sort((p, q) => n[q] - n[p])[0]; if (b != null) h = [b >> 16 & 255, b >> 8 & 255, b & 255]; } catch { } tint.set(cv, h); } return h; };
  const TINTS = [['white', 244, 240, 228], ['gold', 255, 214, 116], ['dim', 143, 148, 184], ['red', 255, 138, 122], ['green', 157, 240, 160], ['blue', 159, 216, 255], ['orange', 255, 154, 92], ['yellow', 255, 227, 92], ['pink', 255, 158, 199], ['violet', 138, 162, 255], ['yellow', 255, 239, 112], ['pale red', 255, 176, 160]];
  const tintName = c => { let b = '', d = 60; if (c) for (const [n, r, g, bl] of TINTS) { const q = Math.abs(c[0] - r) + Math.abs(c[1] - g) + Math.abs(c[2] - bl); if (q < d) { d = q; b = n; } } return b; };
  const CP = CanvasRenderingContext2D.prototype, draw0 = CP.drawImage, fill0 = CP.fillRect, isBattle = new WeakMap();
  const battle = () => U().layers.find(l => { if (!l.full || !l.draw) return false; let b = isBattle.get(l); if (b === undefined) isBattle.set(l, b = /\.hitImg/.test(String(l.draw))); return b; });
  // The game draws each glyph from a sheet of one colour, under the current transform. The first glyph of a text gives its true place and colour.
  // A layer can paint over the layers below it, so text that lies under a later window, fill or large picture is not on the screen and is left out.
  // The list of foes is the exception: the picture shows the foes themselves.
  const sample = () => {
    const ev = []; let pend = null, main = null, bar = null;
    const solid = c => c.globalAlpha > .98 && c.globalCompositeOperation == 'source-over' && c.canvas.id != 'c' && c.getTransform().isIdentity;
    window.__txt = (s, x, y, w, h) => { pend = null; if (s === null) ev.push({ w: [x, y, w, h] }); else if (s === '=>') ev.push({ c: 1, s: '=>', x, y }); else if (String(s).trim()) ev.push(pend = { s: String(s), x, y }); };
    CP.drawImage = function (img, ...a) {
      if (pend && a.length == 8 && a[3] == 10) { const m = this.getTransform(); main = this; if (!m.isIdentity) { pend.ox = Math.round(m.e); pend.oy = Math.round(m.f); pend.x = Math.round(m.a * pend.x + m.e); pend.y = Math.round(m.d * pend.y + m.f); } pend.rgb = rgbOf(img); pend.col = tintName(pend.rgb); pend = null; }
      else if (solid(this)) { const r = a.length == 2 ? [a[0], a[1], img.width, img.height] : a.length == 4 ? a : a.slice(4); if (r[2] * r[3] >= 16000) ev.push({ o: r, ctx: this }); }
      return draw0.call(this, img, ...a);
    };
    CP.fillRect = function (x, y, w, h) {
      if (h == 3 && this.fillStyle == '#07081a') bar = [x, y, w]; else { if (bar && h == 2 && x == bar[0] && y == bar[1]) ev.push({ bar: [x, y, w / bar[2]] }); bar = null; }
      if (w * h >= 12000 && solid(this) && typeof this.fillStyle == 'string' && !this.fillStyle.startsWith('rgba')) ev.push({ o: [x, y, w, h], ctx: this }); return fill0.call(this, x, y, w, h);
    };
    try { U().start.draw(); } finally { window.__txt = null; CP.drawImage = draw0; CP.fillRect = fill0; }
    const cover = [], foeWin = battle() ? ev.findIndex(e => e.w && e.w[0] < 100 && e.w[1] >= 130) : -1; let foeEnd = foeWin;
    if (foeWin >= 0) { foeEnd = ev.findIndex((e, n) => n > foeWin && e.w && e.w[0] < 100 && e.w[1] >= 130); if (foeEnd < 0) foeEnd = ev.length; }
    const bars = ev.filter(e => e.bar); for (const e of ev) if (e.s && !e.c) { const b = bars.find(b => b.bar[0] == e.x && b.bar[1] == e.y + 10); if (b) e.hp = Math.round(b.bar[2] * 20) * 5 || (b.bar[2] > 0 ? 1 : 0); }
    ev.forEach((e, n) => { e.n = n; const r = e.w || (e.o && e.ctx == main ? e.o : null); if (r) cover.push({ n, r }); });
    const under = e => cover.some(c => c.n > e.n && e.x + 1 >= c.r[0] && e.x + 1 < c.r[0] + c.r[2] && e.y + 4 >= c.r[1] && e.y + 4 < c.r[1] + c.r[3]);
    return ev.filter(e => !e.o && !e.bar && (e.w || (e.n > foeWin && e.n < foeEnd && e.x < 114 && e.y >= 138) || !under(e)) && (!e.rgb || e.rgb[0] + e.rgb[1] + e.rgb[2] > 150)).map(e => { if (e.w && e.n == foeWin) e.foes = 1; return e; });
  };
  const hasCur = ev => ev.some(e => e.c);

  function layout(ev) {
    const wins = [], loose = [];
    ev.forEach((e, n) => {
      if (e.w) return wins.push({ r: e.w, it: [], title: '', n, foes: e.foes });
      const l = wins[wins.length - 1]; if (l && l.n == n - 1 && !e.c && e.x == l.r[0] + 12 && e.y == l.r[1] - 2) { l.title = e.s; e.isTitle = 1; return; }
      let w = null; for (let i = wins.length - 1; i >= 0 && !w; i--) { const [a, b, c, d] = wins[i].r; if (e.x >= a - 4 && e.x <= a + c && e.y >= b - 8 && e.y <= b + d) w = wins[i]; }
      e.n = n; e.ttl = w ? w.title : ''; e.free = !w; (w ? w.it : loose).push(e);
    });
    for (const w of wins) if (hasCur(w.it)) w.it.forEach(e => e.menu = 1);
    return { wins, loose };
  }

  // In battle a number has no words with it. The party stands at fixed places. A foe is known from the place of the target cursor when its name was lit.
  const foes = new Map(); let foesOf = null, names = [];
  function learn(ev) {
    const L = battle(); if (L != foesOf) { foesOf = L; foes.clear(); } if (!L) return;
    const { wins, loose } = layout(ev), cur = loose.filter(e => e.c), party = wins.find(w => w.r[0] >= 100 && w.r[1] >= 130 && w.r[2] >= 150);
    if (party) { const r = []; for (const e of [...party.it].sort((p, q) => p.y - q.y || p.x - q.x)) if (!e.c && (!r.length || e.y - r[r.length - 1].y > 12)) r.push(e); names = r.map(e => e.s); }
    const lit = wins.filter(w => w.r[0] < 100 && w.r[1] >= 130).flatMap(w => w.it.filter(e => e.col == 'gold'));
    if (cur.length == 1 && cur[0].x < 220 && lit.length == 1) foes.set(lit[0].s, { x: cur[0].x, y: cur[0].y });
  }
  function target(e, mark) {
    const num = e.ox != null, X = num ? e.ox : e.x0 + e.s.length * 3, Y = num ? e.oy + 6 : e.y0;
    // A party member who acts stands 18 pixels nearer to the foes.
    if (X >= 228) {
      let best = null; for (let i = 0; i < 4; i++) for (let n = 0; n < 3; n++) { const cx = 256 + i * 12 + n * 10, cy = 81 + i * 13 - n * 9, dy = Y > cy ? Y - cy : Y < cy - 7 ? cy - 7 - Y : 0, d = Math.min(Math.abs(X - cx), Math.abs(X - cx + 18)) + dy; if (!best || d < best.d) best = { d, i }; }
      if (!num) { let i = Math.round((X - 256) / 12); i = Math.max(0, Math.min(3, i)); return names[i] || 'party member ' + (i + 1); }
      return best.d < 14 ? names[best.i] || 'party member ' + (best.i + 1) : 'the party';
    }
    if (mark) { const near = [...foes].filter(([, c]) => X >= c.x + 10 && X <= c.x + 54 && Y <= c.y && Y >= c.y - 70).sort((a, b) => b[1].y - a[1].y); return near.length ? near[0][0] : 'a foe'; }
    const hit = []; for (const [name, c] of foes) for (let n = 0; n < 3; n++) { const px = X - n * 10, py = Y + n * 9; if (px >= c.x + 10 && px <= c.x + 54 && py >= c.y - (num ? 9 : 4) && py <= c.y + (num ? 3 : 16)) { hit.push({ name, n }); break; } }
    hit.sort((a, b) => a.n - b.n); return hit.length ? hit[0].name : `a foe (at ${X},${Y})`;
  }

  function tracker() {
    let live = [], armed = false; const out = [], inBattle = () => !!battle(), old = new Set(), at = e => e.s + '@' + e.x + ',' + e.y;
    const feed = ev => {
      layout(ev); const now = ev.filter(e => !e.w && !e.c && !e.isTitle), used = new Set();
      for (const it of live) {
        let m = now.findIndex((e, i) => !used.has(i) && e.x == it.x && e.y == it.y && (e.s.startsWith(it.s) || it.s.startsWith(e.s)));
        if (m < 0) m = now.findIndex((e, i) => !used.has(i) && e.s == it.s && Math.abs(e.x - it.x) < 14 && Math.abs(e.y - it.y) < 14);
        it.on = m >= 0; if (it.on) { used.add(m); const e = now[m]; if (e.s.length > it.s.length) it.s = e.s; it.x = e.x; it.y = e.y; it.ttl = e.ttl; it.menu ||= e.menu; }
      }
      const fresh = now.filter((e, i) => !used.has(i)), gone = live.filter(it => !it.on && it.fresh && !it.menu && !it.low && !(!/[A-Za-z]/.test(it.s) && !it.pop && fresh.some(e => e.x == it.x && e.y == it.y)));
      if (gone.length) out.push(gone);
      live = live.filter(it => it.on); const b = inBattle(); for (const e of fresh) live.push({ s: e.s, x: e.x, y: e.y, x0: e.x, y0: e.y, ox: e.ox, oy: e.oy, col: e.col, ttl: e.ttl, menu: e.menu, pop: b && e.free && e.y < 136 && e.y > 47, low: b && e.y >= 136, fresh: armed && !old.has(at(e)) });
    };
    return { feed, arm() { armed = true; live.forEach(e => old.add(at(e))); }, out, get live() { return live; } };
  }
  const tag = e => (e.col && e.col != 'white' && (e.col != 'dim' || e.menu) ? ` [${e.col}]` : '') + (e.hp != null ? ` (HP bar: ${e.hp}%)` : '');
  const rowsOf = it => { const r = []; for (const e of [...it].sort((p, q) => p.y - q.y || p.x - q.x)) { const l = r[r.length - 1]; if (l && Math.abs(l.y - e.y) <= 4) l.e.push(e); else r.push({ y: e.y, e: [e] }); } return r.map(o => o.e.sort((p, q) => p.x - q.x).map(e => e.s + tag(e)).join('  ')); };
  // Text that blinks comes and goes many times at one place. It is told once, and not at all while it is still on the screen.
  function story(T) {
    const l = [], key = e => e.s + '@' + e.x0 + ',' + e.y0, told = new Set(T.live.map(key));
    for (const g of T.out) {
      const it = g.filter(e => e.pop || !told.has(key(e))); it.forEach(e => told.add(key(e))); if (!it.length) continue;
      const pops = it.filter(e => e.pop), rest = it.filter(e => !e.pop), who = rest.find(e => e.ttl)?.ttl, parts = [];
      if (rest.length) parts.push((who ? who + ': ' : '') + rowsOf(rest).join(' ')); if (pops.length) parts.push(pops.map(e => `${e.s}${tag(e)} on ${target(e)}`).join('; '));
      const s = parts.join('  |  '); if (l[l.length - 1]?.s == s && !pops.length) l[l.length - 1].n++; else l.push({ s, n: 1 });
    }
    return l.map(o => '  ' + o.s + (o.n > 1 ? `  (x${o.n})` : ''));
  }

  async function settle(T, cap = 2400) {
    const known = new Set(); let cur = '', quiet = 0, n = 0, idleN = 0, ev = sample(); T.feed(ev); for (const e of ev) if (e.s) known.add(e.s); cur = ev.filter(e => e.c).map(e => e.y).join();
    for (;;) {
      await step(2); n += 2; ev = sample(); T.feed(ev);
      if (idle()) { if (++idleN >= 2) { learn(ev); return { ev }; } continue; } idleN = 0;
      let fresh = false; for (const e of ev) if (e.s && !known.has(e.s)) { known.add(e.s); fresh = true; }
      const c = ev.filter(e => e.c).map(e => e.y).join(); if (c != cur) { cur = c; fresh = true; }
      quiet = fresh ? 0 : quiet + 2;
      if (quiet >= (c ? 10 : 200)) { learn(ev); return { ev }; }
      if (n >= cap) return { ev, late: 1 };
    }
  }

  const SITE = { castle: 'a castle with red flags', vesper: 'a town with red roofs', harrowgate: 'a town with red roofs', cloudrest: 'a town with red roofs', saltmere: 'a harbour town with blue roofs', fennick: 'a village on stilts with mossy roofs', delver: 'a mine door in a rock', lumen: 'a walled city with domes', frosthollow: 'a town under snow', observatory: 'a domed building with a telescope', mire: 'a cave under swamp roots', barrow: 'a grass mound with a stone door', cinder: 'a volcano', frostfang: 'a cave of blue ice', trial: 'a pale stone citadel', sunken: 'a spire that stands in the water', tower: 'a thin tower with a clock', ruin: 'a ruined sandstone arch' };
  const NAME = { castle: 'Castle Vesperhold', vesper: 'Vesper', observatory: 'Old Observatory', saltmere: 'Saltmere', fennick: 'Fennick', mire: 'Mire Cave', delver: 'Delver Hold', harrowgate: 'Harrowgate', barrow: 'The Long Barrow', lumen: 'Lumen', cinder: 'Mount Cinder', frosthollow: 'Frosthollow', frostfang: 'Frostfang', ruin: 'Skyport Ruin', trial: 'Citadel of Trials', cloudrest: 'Cloudrest', sunken: 'Sunken Temple', tower: 'The Clock Tower' };
  const WT = { 0: '.', 1: '.', 2: '"', 3: '^', 4: 'n', 5: ':', 6: ',', 7: '*', 8: 't', 9: '~', 10: '~', 11: '=', 12: '=', 13: '+', 14: 'H', 15: 'H', 16: 'a', 17: 'x', 18: 'A', 19: 'V', 20: 'R' };
  const WL = { '.': 'grass', '"': 'forest', '^': 'mountain', n: 'hills', ':': 'sand', ',': 'marsh', '*': 'snow', t: 'pine forest', '~': 'sea', '=': 'river', '+': 'road', H: 'bridge', a: 'ash', x: 'dead trees', A: 'snow peak', V: 'volcanic rock', R: 'rock' };
  const TOWN = { 3: 'T', 4: 'T', 7: '#', 8: '#', 9: '^', 10: '^', 11: '^', 12: '^', 13: '^', 14: '^', 15: '#', 16: '#', 17: 'D', 18: 'S', 19: 'S', 20: 'S', 21: 'S', 22: 'S', 23: 'S', 24: 'S', 25: 'o', 26: 'i', 27: 'o', 28: 'o', 32: '#', 33: '_', 34: 'o', 35: 'o', 36: 'o', 37: 'o', 38: '#', 39: 'o' };
  const TL = { '.': 'open ground or floor', ':': 'path', T: 'tree or bush', '#': 'wall', '^': 'roof', D: 'door', S: 'shop sign', o: 'object', i: 'lamp post', _: 'counter', '~': 'water', '=': 'dock', E: 'the way out', C: 'closed chest', c: 'open chest', L: 'door with a clock on it' };
  const SIGN = { 18: 'a sword', 19: 'a shield', 20: 'a red potion', 21: 'a white star', 22: 'a purple moon', 23: 'a bed', 24: 'a gold cross' };
  const THING = { 25: 'a well', 34: 'a bookshelf', 35: 'a bed', 36: 'a table', 37: 'a throne', 39: 'a gravestone' };
  const HAZ = { castle: 'dark water', cave: 'rubble', crypt: 'dark pit', ice: 'blue ice', marsh: 'bog', orrery: 'starry gap', sunken: 'teal water', volcano: 'lava' };
  const DL = { '.': 'floor', '#': 'wall', '>': 'stairs with a down arrow', '<': 'stairs with an up arrow', P: 'pillar', '*': 'lamp', C: 'closed chest', c: 'open chest', A: 'small standing clock', X: 'figure', L: 'lever', G: 'shut door with a gem', g: 'open doorway', O: 'brass dial', Q: 'centre of a great clock on the floor' };
  const LAMP = ['amber', 'cyan', 'pink', 'green'], GEM = ['blue', 'pink', 'yellow', 'orange'];
  const rel = (dx, dy) => { const a = []; if (dx) a.push(Math.abs(dx) + (dx < 0 ? ' left' : ' right')); if (dy) a.push(Math.abs(dy) + (dy < 0 ? ' up' : ' down')); return a.join(', ') || 'here'; };
  const wrap = v => (v % W + W) % W, near = (v, r) => r + (wrap(v - r + W / 2) - W / 2);
  const FACE = { up: 'up', down: 'down', left: 'left', right: 'right' };

  function fieldView() {
    const f = F(), G = f.G, d = f.debug, world = G.map == 'world', map = world ? null : d.map;
    let cx = G.x * 16 + 8 - 160, cy = G.y * 16 + 8 - 120; const town = map && map.town && !map.dun;
    if (town) { cx = Math.max(0, Math.min(map.w * 16 - 320, cx)); cy = Math.max(0, Math.min(map.h * 16 - 240, cy)); }
    const xa = Math.floor(cx / 16), xb = Math.floor((cx + 319) / 16), ya = Math.floor(cy / 16), yb = Math.floor((cy + 239) / 16);
    const grid = [], things = [], used = new Set(), add = (x, y, s) => things.push({ dx: x - G.x, dy: y - G.y, s });
    const put = (x, y, c) => { if (x >= xa && x <= xb && y >= ya && y <= yb) { grid[y - ya][x - xa] = c; return true; } return false; };
    for (let y = ya; y <= yb; y++) { const r = []; for (let x = xa; x <= xb; x++) r.push(' '); grid.push(r); }
    let head = '', legend = {};
    if (world) {
      const sites = {}; let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = wrap(y) * W + wrap(x), k = d.siteAt[i]; if (k) { const s = sites[k] ||= { c: String(++n), t: [] }; s.t.push([x, y]); put(x, y, s.c); } else put(x, y, WT[f.world[i]] || '?'); }
      for (const k in sites) { const [x, y] = sites[k].t.sort((a, b) => Math.abs(a[0] - G.x) + Math.abs(a[1] - G.y) - Math.abs(b[0] - G.x) - Math.abs(b[1] - G.y))[0]; add(x, y, `${sites[k].c}: ${SITE[k] || 'a building'}, 2 by 2 tiles, nearest tile`); }
      if (!G.flags.corvane) { const x = near(69, G.x); if (put(x, 54, 'G')) add(x, 54, 'G: a guard who stands on the road'); }
      if (G.ship && G.mode != 'ship') { const x = near(G.ship.x, G.x), y = near(G.ship.y, G.y); if (put(x, y, 'S')) add(x, y, 'S: a ship'); }
      if (G.air && G.mode != 'air') { const x = near(G.air.x, G.x), y = near(G.air.y, G.y); if (put(x, y, 'K')) add(x, y, 'K: an airship on the ground'); }
      head = 'World map view. ' + (G.mode == 'ship' ? 'You sail a ship.' : G.mode == 'air' ? 'You fly an airship.' : 'You walk.'); legend = WL;
    } else {
      const dark = map.dark, I = (x, y) => y * map.w + x;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        if (x < 0 || y < 0 || x >= map.w || y >= map.h) continue; if (dark && Math.hypot(x - G.x, y - G.y) > 9.5) { put(x, y, '?'); continue; }
        const i = I(x, y), b = map.base[i], o = map.over[i]; let c;
        if (town) { c = o >= 0 ? TOWN[o] || '#' : b == 5 || b == 6 ? '~' : b == 1 ? ':' : b == 40 ? '=' : '.'; if (SIGN[o]) { const door = map.over[i + 1] == 17; add(x, y, `S: a sign that shows ${SIGN[o]}${door ? ', left of a door' : ''}`); } if (THING[o]) add(x, y, 'o: ' + THING[o]); }
        else { c = o == 8 ? 'P' : o == 9 ? 'P' : b == 10 ? '>' : b == 11 ? '<' : b == 6 || b == 7 ? '~' : b >= 3 && b <= 5 ? '#' : '.'; if (c == '>' || c == '<') add(x, y, c + ': ' + DL[c]); }
        const e = map.ev[x + ',' + y]; if (e && e.leave && town) c = 'E'; if (e && e.lock && !G.flags.unlocked) { c = 'L'; add(x, y, 'L: a door with a clock on it'); }
        put(x, y, c);
      }
      const vis = (x, y) => x >= xa && x <= xb && y >= ya && y <= yb && !(dark && Math.hypot(x - G.x, y - G.y) > 9.5);
      for (const [x, y, k] of map.lamps || []) if (vis(x, y)) { put(x, y, '*'); add(x, y, `*: a lamp with ${LAMP[k]} light`); }
      for (const [x, y] of map.beds || []) if (vis(x, y)) { put(x, y, 'o'); add(x, y, 'o: a bed'); }
      map.chests.forEach((c, i) => { if (vis(c.x, c.y)) { const open = G.chests.has(`${G.map}:${G.floor}:${i}`); put(c.x, c.y, open ? 'c' : 'C'); add(c.x, c.y, open ? 'c: an open chest' : 'C: a closed chest'); } });
      if (map.altar && vis(...map.altar)) { put(map.altar[0], map.altar[1], 'A'); add(map.altar[0], map.altar[1], 'A: a small standing clock'); }
      for (const [x, y, n] of map.levers || []) if (vis(x, y)) { put(x, y, 'L'); add(x, y, `L: a lever with ${n} gold mark${n > 1 ? 's' : ''} under it`); }
      for (const k in map.gates || {}) { const [x, y] = k.split(',').map(Number), g = map.gates[k]; if (!vis(x, y)) continue; const shut = g != d.hand; put(x, y, shut ? 'G' : 'g'); add(x, y, shut ? `G: a shut door with a ${GEM[g]} gem` : `g: an open doorway with ${GEM[g]} posts`); }
      if (map.dial && vis(...map.dial)) { put(map.dial[0], map.dial[1], 'O'); add(map.dial[0], map.dial[1], 'O: a brass dial'); }
      if (map.clock && vis(...map.clock)) { put(map.clock[0], map.clock[1], 'Q'); add(map.clock[0], map.clock[1], map.gates ? `Q: the centre of a great clock on the floor. Its rim has four marks: blue at the top, pink at the right, yellow at the bottom, orange at the left. The hand points ${['up', 'right', 'down', 'left'][d.hand]}` : 'Q: the centre of a great clock on the floor, with three hands'); }
      if (d.bossHere() && vis(map.boss[0], map.boss[1])) { const [x, y, id] = map.boss; put(x, y, 'X'); if (id == 'corvane') put(x + 1, y, 'X'); add(x, y, 'X: ' + (id == 'corvane' ? 'two people who stand together' : id == 'odile' ? (G.flags.refused ? 'a ball of light' : 'a person who floats above the floor') : 'a dark shape with horns')); }
      if (map.id == 'void' && map.floor < 4 && !G.flags['echo' + map.floor] && vis(...map.end)) { put(map.end[0], map.end[1], 'X'); add(map.end[0], map.end[1], 'X: a dark shape with horns, on the stairs'); }
      let n = 0; for (const p of d.npcs) if (vis(p.x, p.y)) { const c = '123456789abcdefghjkmnpqrsuvwyz'[n++] || '&'; put(p.x, p.y, c); add(p.x, p.y, `${c}: ${p.mon ? 'a small creature' : WHO[p.s] || 'a person'}${map.over[p.y * map.w + p.x] == 35 ? ', who lies in a bed' : ''}`); }
      head = (town ? 'Town view.' : 'Indoor view.') + (dark ? ' It is dark. You see only the tiles near you; "?" is too dark to see.' : ''); legend = town ? TL : { ...DL, '~': HAZ[map.hazard] || 'water' };
    }
    put(G.x, G.y, '@');
    const txt = grid.map(r => r.join('')), seen = new Set(txt.join('')), px = G.x - xa, py = G.y - ya;
    let ruler = ''; for (let i = 0; i < txt[0].length; i++) ruler += i == px ? '@' : (i - px) % 5 == 0 ? '|' : ' ';
    const out = [head + ` You face ${FACE[G.dir]}.`, '      ' + ruler];
    txt.forEach((r, i) => out.push((i == py ? '   @ ' : String(i - py).padStart(4) + ' ').replace('-', '-') + ' ' + r));
    const lg = Object.keys(legend).filter(k => seen.has(k)).map(k => `${k} ${legend[k]}`); if (lg.length) out.push('Key: ' + lg.join('   '));
    if (things.length) { out.push('In view:'); things.sort((a, b) => Math.abs(a.dx) + Math.abs(a.dy) - Math.abs(b.dx) - Math.abs(b.dy)); for (const t of things.slice(0, 24)) out.push(`  ${t.s}: ${rel(t.dx, t.dy)}`); }
    return out;
  }

  const WHO = { 12: 'a man with a crown and a red cloak', 13: 'a guard with a helmet', 14: 'a grey-haired woman in a pale robe', 15: 'a girl in a white dress', 16: 'a man in a blue coat', 17: 'a woman in an apron', 18: 'an old man with a beard', 19: 'an old woman', 20: 'a child', 21: 'a person in a purple hat with gold trim', 22: 'a bald person in a green robe', 23: 'a short person in a brown hood', 24: 'a person with a red headscarf', 25: 'a person in purple and gold clothes', 26: 'a person in armour with a plume', 27: 'an orange cat', 28: 'a person in a wide straw hat', 29: 'a person in a white fur hood', 30: 'a rat that stands upright', 31: 'a pale blue figure' };
  function mapScreen(ev) {
    const f = F(), G = f.G, d = f.debug, world = f.world, cols = 64, rows = 32, cw = 2, chh = 4;
    const cls = t => t == 9 || t == 10 ? '~' : t == 3 || t == 18 || t == 20 ? '^' : t == 2 || t == 8 || t == 17 ? '"' : t == 5 ? ':' : t == 7 ? '*' : t == 6 ? ',' : t == 16 || t == 19 ? 'a' : t == 11 || t == 12 ? '=' : '.';
    const grid = []; for (let r = 0; r < rows; r++) { const row = []; for (let c = 0; c < cols; c++) { const n = {}; for (let y = 0; y < chh; y++) for (let x = 0; x < cw; x++) { const k = cls(world[(r * chh + y) * W + c * cw + x]); n[k] = (n[k] || 0) + 1; } row.push(Object.keys(n).sort((a, b) => n[b] - n[a])[0]); } grid.push(row); }
    const pos = {}; for (let i = 0; i < W * W; i++) { const k = d.siteAt[i]; if (k && !pos[k]) pos[k] = { x: i % W, y: Math.floor(i / W) }; }
    const hidden = k => ['cloudrest', 'trial', 'tower', 'ruin'].includes(k) && !G.flags.airship && !(k == 'ruin' && G.flags.skystone);
    const me = G.map == 'world' ? { x: G.x, y: G.y } : pos[G.map == 'void' ? 'observatory' : G.map] || { x: G.x, y: G.y };
    const label = (ev.find(e => e.s && e.y > 225) || {}).s || '', picked = Object.keys(NAME).find(k => label.replace(/^Near: /, '') == NAME[k]);
    const mark = (p, c) => { grid[Math.min(rows - 1, Math.floor(p.y / chh))][Math.min(cols - 1, Math.floor(p.x / cw))] = c; }, dots = [];
    for (const k in pos) if (!hidden(k)) { mark(pos[k], k == picked ? 'O' : 'o'); dots.push({ k, dx: pos[k].x - me.x, dy: pos[k].y - me.y }); }
    if (G.ship) mark(G.ship, 'S'); if (G.air) mark(G.air, 'K'); mark(me, '@');
    const out = ['The Map screen: a picture of the whole world. Here each character is 2 tiles wide and 4 tiles high. Up is north.', ...grid.map(r => '  ' + r.join('')), 'Key: ~ sea   . grass   " forest   ^ mountain   : sand   * snow   , marsh   a ash   = river   o a gold dot (a place)   O the gold dot in the white frame   @ the red mark (you)' + (G.ship ? '   S a light blue mark' : '') + (G.air ? '   K a pink mark' : '')];
    out.push('Text under the picture: ' + (label || '(none)')); out.push('Gold dots, counted in tiles from the red mark: ' + dots.sort((a, b) => Math.abs(a.dx) + Math.abs(a.dy) - Math.abs(b.dx) - Math.abs(b.dy)).map(o => (o.k == picked ? 'the framed dot ' : 'dot ') + rel(o.dx, o.dy)).join('; ') + '.');
    return out;
  }

  // The floor map of the menu, with the same rules as its picture in src/menu.js.
  function floorScreen() {
    const f = F(), G = f.G, m = f.floor(), seen = G.seen[G.map + ':' + G.floor] || [], on = (x, y) => seen[(y >> 2) * 10 + (x >> 2)], open = i => m.base[i] < 3 || m.base[i] > 5;
    const tint = { volcano: 'orange', marsh: 'green', ice: 'pale blue' }[m.hazard], grid = [], marks = [], used = {};
    for (let y = 0; y < m.h; y++) { const r = []; for (let x = 0; x < m.w; x++) { const i = y * m.w + x; r.push(!on(x, y) ? ' ' : !open(i) ? [1, -1, m.w, -m.w, m.w + 1, m.w - 1, 1 - m.w, -1 - m.w].some(o => open(i + o)) ? '#' : ' ' : m.base[i] == 6 ? !m.solid[i] && tint ? '~' : 'v' : m.solid[i] ? 'o' : '.'); } grid.push(r); }
    const mark = (x, y, c, t) => { if (!on(x, y)) return; grid[y][x] = c; used[c] = 1; marks.push(t + ' ' + rel(x - G.x, y - G.y)); };
    m.chests.forEach((c, i) => G.chests.has(`${G.map}:${G.floor}:${i}`) ? mark(c.x, c.y, 'c', 'a grey mark') : mark(c.x, c.y, 'C', 'a gold mark'));
    for (const [x, y] of m.lamps || []) mark(x, y, '+', 'a plus sign'); if (m.altar) mark(m.altar[0], m.altar[1], 'A', 'a blue mark');
    for (const k in m.gates) mark(...k.split(',').map(Number), 'D', 'a door mark'); for (const [x, y] of m.levers || []) mark(x, y, 'L', 'a violet mark');
    mark(m.start[0], m.start[1], '<', 'the large white mark'); mark(m.end[0], m.end[1], '>', 'the large green mark'); grid[G.y][G.x] = '@';
    const rows = grid.map(r => r.join('')).filter(r => r.trim()), cut = Math.min(...rows.map(r => r.search(/\S/))), has = c => rows.some(r => r.includes(c));
    const key = [['.', 'floor'], ['#', 'wall'], ['o', 'a dark square on the floor'], ['~', tint + ' ground'], ['v', 'dark blue ground'], ['C', 'a gold mark'], ['c', 'a grey mark'], ['+', 'a plus sign in colour'], ['A', 'a blue mark'], ['D', 'a mark in the colour of a door'], ['L', 'a violet mark'], ['<', 'the large white mark'], ['>', 'the large green mark']].filter(([c]) => has(c) || used[c]);
    return ['The Map screen: a picture of this floor. It shows only the ground that you have seen. Each character is one tile. Up on the page is up in the game.', ...rows.map(r => '  ' + r.slice(cut).trimEnd()), 'Key: ' + key.map(([c, t]) => c + ' ' + t).join('   ') + '   @ the red mark that blinks (you)', ...(marks.length ? ['Marks, counted in tiles from the red mark: ' + marks.join('; ') + '.'] : [])];
  }

  const fieldLayer = () => U().layers.findIndex(l => l.update && /\.time\+\+/.test(String(l.update)));
  const fieldShown = () => { const i = fieldLayer(); return alive && i >= 0 && !U().layers.slice(i + 1).some(l => l.full); };
  function render(ev, withField) {
    const out = [], L = layout(ev), wins = L.wins, fight = !!battle(); learn(ev);
    const loose = L.loose, foeWin = wins.find(w => w.foes);
    const isMap = alive && wins.some(w => w.r[0] == 46 && w.r[1] == 2 && w.r[2] == 228);
    if (isMap) out.push(...mapScreen(ev));
    else {
      if (alive && wins.some(w => w.r[0] == 4 && w.r[1] == 2 && w.r[2] == 228)) out.push(...floorScreen()); else if (withField && fieldShown()) out.push(...fieldView());
      for (const w of wins) { const r = rowsOf(w.it); if (r.length) { out.push(w == foeWin ? '[the foes]' : w.title && w.it.length ? `[window "${w.title}"]` : '[window]'); r.forEach(s => out.push('  ' + s)); } }
      const cur = loose.filter(e => e.c), plain = loose.filter(e => !e.c), marks = fight ? plain.filter(e => e.y > 47 && e.y < 136) : [], other = plain.filter(e => !marks.includes(e));
      if (other.length) { out.push('[text with no window]'); rowsOf(other).forEach(s => out.push('  ' + s)); }
      for (const e of marks) out.push(/[A-Za-z]/.test(e.s) || e.ox == null ? `[a mark over ${target({ ...e, ox: null, x0: e.x, y0: e.y }, 1)}] ${e.s}${tag(e)}` : `[a number floats over ${target({ ...e, x0: e.x, y0: e.y })}] ${e.s}${tag(e)}`);
      if (cur.length) out.push(fight ? `[the target cursor points at: ${cur.map(c => c.x >= 220 ? names[Math.max(0, Math.min(3, Math.round((c.x - 232) / 12)))] || 'a party member' : [...foes].find(([, p]) => p.x == c.x && p.y == c.y)?.[0] || 'a foe').join(', ')}]` : `[a cursor with no window, at ${cur.map(c => c.x + ',' + c.y).join(' and ')}]`);
    }
    if (boxOpen()) { const b = box(), q = s => b.querySelector(s); out.push('[a dialog box of the browser page, on top of the game]', '  Title: ' + q('b').textContent, '  ' + q('p').textContent, '  Text field: ' + q('textarea').value, '  Buttons: ' + [...b.querySelectorAll('button')].map(x => x.textContent).join(' / ') + (q('i').textContent ? '   Note: ' + q('i').textContent : ''), '  (The "b" button closes this box.)'); }
    if (!out.length) out.push('(The screen shows a picture with no text.)');
    return out;
  }

  const isDir = k => k in DIRS, where = () => { const g = F()?.G; return g ? [g.map, g.floor, g.x, g.y].join() : ''; }, place = () => where().split(',').slice(0, 2).join();
  async function press(tokens) {
    const T = tracker(); T.feed(sample()); T.arm(); let done = 0, why = '', r = { ev: sample() };
    for (let i = 0; i < tokens.length; i++) {
      const k = tokens[i], was = idle(), cur = hasCur(r.ev), wasBox = boxOpen(), at = where(), pl = place();
      U().press(k); await step(2); U().release(k);
      if (was && isDir(k)) { let c = 0; while (F().debug.moving && c++ < 400) await step(1); await step(1); } else await step(2);
      r = await settle(T); done++; const now = idle(), last = i == tokens.length - 1;
      if (r.late) { why = 'the screen was still changing after a long wait'; break; }
      if (was && isDir(k) && now && where() == at) { why = `you cannot go ${k} from here`; break; }
      if (last) break;
      if (was && place() != pl) { why = 'you came to a new place'; break; }
      if (boxOpen() && !wasBox) { why = 'a dialog box opened'; break; }
      if (!was && now) { why = 'the game gave control back to you on the field'; break; }
      if (was && !now && (isDir(k) || k == 'a' && isDir(tokens[i + 1]))) { why = 'something happened'; break; }
      if (k == 'a' && !cur && hasCur(r.ev) && !now) { why = 'a menu or a choice appeared'; break; }
    }
    window.__H.last = T.out.map(g => g.map(e => [e.s, e.x0, e.y0, e.ox, e.oy, e.col, e.pop ? 'pop' : '', e.menu ? 'menu' : '']));
    return { done, left: tokens.length - done, why, story: story(T), screen: render(r.ev, true) };
  }
  async function wait(n) { const T = tracker(); T.feed(sample()); T.arm(); for (let i = 0; i < n; i += 2) { await step(2); T.feed(sample()); } const ev = sample(); return { story: story(T), screen: render(ev, true) }; }
  const look = () => ({ screen: render(sample(), true) });
  async function boot() { for (let i = 0; i < 400; i++) { await step(5); if (sample().some(e => e.s)) break; await new Promise(r => setTimeout(r, 25)); } const T = tracker(); await settle(T); return look(); }
  const status = () => { const g = F()?.G; return g ? { alive, map: g.map, floor: g.floor, x: g.x, y: g.y, mode: g.mode, lv: g.party.map(c => c.lv), cls: g.party.map(c => c.cls), hp: g.party.map(c => c.hp), gold: g.gold, flags: Object.keys(g.flags).filter(k => g.flags[k]), hours: g.hours.length, time: g.time, steps: g.steps, defeats: F().debug.defeats, frames } : { alive: false, frames }; };
  window.__H = { press, wait, look, boot, status, step, sample };
})();
