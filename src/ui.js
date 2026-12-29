// Input, frame loop, layers, dialogue and choice windows.
import { g, buf, VW, VH, win, text, tw, wrapText, cursor, GOLD, DIM, fill, mk } from './gfx.js';
import { Audio } from './audio.js';
export const opt = { speed: 2, music: 7, sfx: 8, text: 1, calm: +!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches };
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', Enter: 'a', Space: 'a', KeyZ: 'a', KeyJ: 'a', KeyX: 'b', Escape: 'b', Backspace: 'b', KeyK: 'b', KeyM: 'menu', KeyC: 'menu', Tab: 'menu', ShiftLeft: 'run', ShiftRight: 'run' };
const down = {}, rep = {}; let queue = [];
export const held = k => !!down[k];
export const anyDir = () => ['up', 'down', 'left', 'right'].filter(k => down[k]).sort((a, b) => down[b] - down[a])[0];
export const hit = k => { const i = queue.indexOf(k); if (i < 0) return false; queue.splice(i, 1); return true; };
// Menus take one key per frame, in order: a fast confirm must not overtake a move.
export const nextKey = () => queue.shift();
export const flush = () => { queue = []; tapAt = null; };
let stamp = 0;
export const press = k => { if (modal) { if (k == 'b' || k == 'menu') modal(); return; } if (!down[k]) { down[k] = ++stamp; rep[k] = 0; queue.push(k); if (queue.length > 4) queue.shift(); } Audio.unlock(); };
export const release = k => { delete down[k]; };
export let tapAt = null; export const takeTap = () => { const t = tapAt; tapAt = null; return t; };
export let modal = false; export const setModal = v => { modal = v; for (const k in down) delete down[k]; };

export const layers = [];
export const push = l => (layers.push(l), l);
export const pop = l => { const i = layers.indexOf(l); if (i >= 0) layers.splice(i, 1); };
let waits = [];
export const frame = () => new Promise(r => waits.push(r));
export const wait = async n => { while (n-- > 0) await frame(); };
export let tick = 0;
export const shake = { v: 0 };
let fade = 0; export async function fadeTo(v, n = 12, col = '#05050f') { fadeCol = opt.calm ? '#05050f' : col; const s = fade; for (let i = 1; i <= n; i++) { fade = s + (v - s) * i / n; await frame(); } } let fadeCol = '#05050f';

let cv, cx, scale = 1;
export const isTouch = () => matchMedia('(pointer: coarse)').matches;
export function start() {
  cv = document.getElementById('c'); cx = cv.getContext('2d');
  const fit = () => {
    const b = document.body, W = innerWidth, H = innerHeight, touch = b.classList.contains('touch'), port = H > W * 1.05;
    b.classList.toggle('port', port);
    const availH = touch && port ? Math.max(H - 220, H * .5) : H, availW = touch && !port ? W - 240 : W;
    let s = Math.min(Math.max(availW, W * .5) / VW, availH / VH); const dpr = devicePixelRatio || 1, ds = Math.floor(s * dpr) / dpr; if (ds / s > .9) s = ds;
    const k = Math.min(5, Math.max(2, Math.ceil(s * dpr - .01))); cv.width = VW * k; cv.height = VH * k; scale = k;
    cv.style.width = VW * s + 'px'; cv.style.height = VH * s + 'px'; b.style.setProperty('--lift', port ? Math.max(0, (H - VH * s - 220) / 2) + 'px' : '0px'); cv.style.imageRendering = Math.abs(s * dpr - k) < .02 ? 'pixelated' : 'auto';
  };
  addEventListener('resize', fit); fit(); start.fit = fit;
  const codes = new Set(); let letGo;
  addEventListener('keydown', e => { if (modal) return; const k = KEYS[e.code]; if (k) { e.preventDefault(); codes.add(e.code); if (!e.repeat) press(k); } });
  addEventListener('keyup', e => { const k = KEYS[e.code]; codes.delete(e.code); if (k && ![...codes].some(c => KEYS[c] == k)) release(k); });
  addEventListener('blur', () => letGo());
  // Browsers accept a touch as a reason to start sound only when the finger lifts.
  addEventListener('pointerup', () => Audio.unlock(), true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); Audio.suspend(); } else Audio.resume(); });
  const touchOn = () => { if (!document.body.classList.contains('touch')) { document.body.classList.add('touch'); fit(); } };
  if (isTouch()) touchOn();
  cv.addEventListener('pointerdown', e => { if (e.pointerType == 'touch') touchOn(); focus(); Audio.unlock(); const r = cv.getBoundingClientRect(); tapAt = [(e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * VH]; });
  cv.addEventListener('contextmenu', e => { e.preventDefault(); press('b'); release('b'); });
  // Direction pad: slide a thumb over it.
  const pad = document.getElementById('pad'); let pid = null, cur = null;
  const dir = e => { const r = pad.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const d = Math.hypot(x, y) < r.width * .07 ? null : Math.abs(x) > Math.abs(y) ? x > 0 ? 'right' : 'left' : y > 0 ? 'down' : 'up'; if (d != cur) { if (cur) release(cur); cur = d; if (d) press(d); pad.dataset.d = d || ''; } };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); if (pid != null) return; pid = e.pointerId; pad.setPointerCapture(pid); dir(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId == pid) dir(e); });
  const padUp = () => { pid = null; if (cur) release(cur); cur = null; pad.dataset.d = ''; };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, e => { if (e.pointerId == pid) padUp(); });
  letGo = () => { padUp(); codes.clear(); for (const k in down) release(k); flush(); };
  for (const b of document.querySelectorAll('[data-k]')) { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); touchOn(); b.setPointerCapture(e.pointerId); press(k); b.classList.add('on'); }); for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { release(k); b.classList.remove('on'); }); b.addEventListener('contextmenu', e => e.preventDefault()); }
  const padState = {};
  const pollPad = () => { const p = [...navigator.getGamepads?.() || []].find(p => p) || { buttons: [], axes: [] }; const B = i => p.buttons[i]?.pressed, a = p.axes, s = { up: B(12) || a[1] < -.5, down: B(13) || a[1] > .5, left: B(14) || a[0] < -.5, right: B(15) || a[0] > .5, a: B(0), b: B(1), menu: B(9) || B(3), run: B(5) || B(2) }; for (const k in s) if (!!s[k] != !!padState[k]) { padState[k] = s[k]; s[k] ? press(k) : release(k); } };
  let last = performance.now(), acc = 0;
  const step = () => {
    tick++;
    for (const k of ['up', 'down', 'left', 'right']) if (down[k]) { if (++rep[k] > 20 && rep[k] % 6 == 0 && queue.length < 2) queue.push(k); }
    const w = waits; waits = []; w.forEach(r => r());
    for (const l of [...layers]) l.update?.();
  };
  const draw = () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    let i = layers.length - 1; while (i > 0 && !layers[i].full) i--; for (; i >= 0 && i < layers.length; i++) layers[i].draw?.();
    if (fade > 0) fill(fadeCol, fade);
    cx.imageSmoothingEnabled = false; let sx = 0, sy = 0; if (shake.v > 0 && !opt.calm) { sx = Math.round((Math.random() - .5) * shake.v) * scale; sy = Math.round((Math.random() - .5) * shake.v) * scale; }
    cx.fillStyle = '#05050f'; if (sx || sy) cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(buf, sx, sy, cv.width, cv.height);
  };
  const loop = t => { requestAnimationFrame(loop); if (window.__ff) { last = t; return; } pollPad(); acc = Math.min(acc + t - last, 100); last = t; let n = 0; while (acc >= 1000 / 60 - .5) { step(); acc -= 1000 / 60; n++; } if (shake.v > 0) shake.v = Math.max(0, shake.v - .3 * n); if (n) draw(); };
  start.step = step; start.draw = draw;
  requestAnimationFrame(loop);
}

// Splits text into boxes of four lines. A box ends at the end of a sentence where possible.
function boxes(s, w) {
  const out = []; let cur = '';
  for (const q of s.match(/.*?[.!?]+["']?(?= |$) ?|.+$/g) || ['']) { if (cur && wrapText(cur + q, w).length > 4) { out.push(cur); cur = ''; } cur += q; }
  return [...out, cur].flatMap(t => { const l = wrapText(t.trim(), w), r = []; for (let i = 0; i < l.length; i += 4) r.push(l.slice(i, i + 4)); return r; });
}
// ---- Dialogue. Text may hold several pages, separated with "|". A page can start with "Name: ". ----
export async function say(s, { port = null, y = null, auto = 0 } = {}) {
  for (const page of String(s).split('|')) {
    let name = null, body = page.trim(); const m = body.match(/^([A-Z][\w'. ]{1,22}): /); if (m) { name = m[1]; body = body.slice(m[0].length); }
    const px = port != null ? 68 : 12;
    for (const lines of boxes(body, VW - px - 22)) {
      const total = lines.join('').length; let n = 0, done = false, timer = 0;
      const l = push({ draw() {
        const h = port != null ? 60 : 18 + Math.max(2, lines.length) * 11, Y = y ?? VH - h - 4;
        win(4, Y, VW - 8, h, name); if (port != null) port(12, Y + 6);
        let c = Math.floor(n); lines.forEach((t, i) => { if (c > 0) text(t.slice(0, c), px, Y + 9 + i * 11); c -= t.length; });
        if (n >= total && tick % 40 < 26) { g.fillStyle = GOLD; g.fillRect(VW - 18, Y + h - 10, 7, 2); g.fillRect(VW - 16, Y + h - 8, 3, 2); }
      } });
      flush();
      while (!done) {
        await frame(); const go = hit('a') || hit('b') || !!takeTap();
        if (n < total) { n += [.6, 1.4, 99][opt.text]; if (Math.floor(n) % 3 == 0) Audio.sfx('text'); if (go) n = total; }
        else if (go || auto && ++timer > auto) done = true;
      }
      pop(l); 
    }
  }
}
// Vertical (or grid) choice list. rows: strings or {t, r (right text), off, d (description), draw}. Returns the index or -1.
export async function choose(rows, { x = 8, y = 8, w = 0, cols = 1, title, sel = 0, max = 99, rowH = 13, cancel = true, desc, extra, keep = false, wrap = true, onSel } = {}) {
  rows = rows.map(r => typeof r == 'string' ? { t: r } : r);
  if (!rows.length) return -1;
  w ||= Math.max(...rows.map(r => tw(r.t) + (r.r ? tw(r.r) + 12 : 0))) * cols + 32 + (cols - 1) * 16;
  const n = rows.length, lines = Math.ceil(n / cols), vis = Math.min(max, lines), h = vis * rowH + 11, cwid = (w - 12) / cols;
  sel = Math.max(0, Math.min(sel, n - 1)); let top = Math.max(0, Math.floor(sel / cols) - vis + 1);
  const l = push({ draw() {
    extra?.(sel); win(x, y, w, h, title);
    for (let i = top * cols; i < Math.min(n, (top + vis) * cols); i++) { const r = rows[i], X = x + 8 + (i % cols) * cwid, Y = y + 7 + (Math.floor(i / cols) - top) * rowH; if (i == sel && !l.dim) cursor(X - 2, Y); r.icon != null && r.icon(X + 11, Y); text(r.t, X + (r.icon != null ? 21 : 12), Y, r.off ? DIM : r.c || undefined); if (r.r != null) text(r.r, X + cwid - 6, Y, r.off ? DIM : r.rc || GOLD, 1); }
    if (top > 0) text('^', x + w - 11, y + 4, GOLD); if (top + vis < lines) { g.fillStyle = GOLD; g.fillRect(x + w - 12, y + h - 8, 5, 1); g.fillRect(x + w - 11, y + h - 7, 3, 1); g.fillRect(x + w - 10, y + h - 6, 1, 1); }
    const d = rows[sel].d ?? desc; if (d) { const ls = d.split('\n'), n = ls.length; win(4, VH - 12 - n * 12, VW - 8, 8 + n * 12); ls.forEach((s, k) => text(s, 12, VH - 6 - (n - k) * 12)); }
  } });
  flush(); onSel?.(sel);
  const move = d => { sel = d; const L = Math.floor(sel / cols); if (L < top) top = L; if (L >= top + vis) top = L - vis + 1; Audio.sfx('cursor'); onSel?.(sel); };
  try {
    for (;;) {
      await frame();
      const k = nextKey();
      if (k == 'up' && (wrap || sel >= cols)) move(sel - cols < 0 ? Math.min(n - 1, (lines - 1) * cols + sel) : sel - cols);
      else if (k == 'down') move(sel + cols >= n ? (Math.floor(sel / cols) < lines - 1 ? n - 1 : sel % cols) : sel + cols);
      else if (k == 'left') { if (cols > 1) move((sel + n - 1) % n); else if (lines > vis) move(Math.max(0, sel - vis)); }
      else if (k == 'right') { if (cols > 1) move((sel + 1) % n); else if (lines > vis) move(Math.min(n - 1, sel + vis)); }
      const t = takeTap(); let ok = k == 'a';
      if (t) { const c = Math.floor((t[0] - x - 6) / cwid), r = Math.floor((t[1] - y - 5) / rowH); if (c >= 0 && c < cols && r >= 0 && r < vis && t[1] > y && t[1] < y + h) { const i = (top + r) * cols + c; if (i < n) { if (i != sel) move(i); ok = true; } } else if (t[1] < y + 6 && t[1] > y - 8 && top) move(Math.max(0, sel - vis * cols)); else if (cancel) { Audio.sfx('cancel'); return -1; } }
      if (ok) { if (rows[sel].off) Audio.sfx('error'); else { Audio.sfx('confirm'); return sel; } }
      if (cancel && (k == 'b' || k == 'menu')) { Audio.sfx('cancel'); return -1; }
    }
  } finally { if (keep) l.dim = true; else pop(l); choose.last = l; }
}
export const yesNo = async (q, no = false, cancel = true) => { const lines = wrapText(q, 230), h = 16 + lines.length * 11, l = push({ draw() { win(30, 70, 260, h); lines.forEach((t, i) => text(t, 42, 79 + i * 11)); } }); const r = await choose(['Yes', 'No'], { x: 220, y: 72 + h, sel: no ? 1 : 0, cancel }); pop(l); return r == 0; };
// Stays open until the player presses a button. Presses in the first frames do not count.
export async function toast(s, guard = 12) { const ls = wrapText(s, 250), w = Math.max(...ls.map(tw)) + 24, h = 14 + ls.length * 11, l = push({ draw() { win((VW - w) / 2, 60, w, h + 4); ls.forEach((t, i) => text(t, VW / 2, 68 + i * 11, undefined, .5)); more((VW + w) / 2 - 13, 58 + h); } }); await pressed(guard); pop(l); }
export const more = (x, y) => { if (tick % 40 < 26) { g.fillStyle = GOLD; g.fillRect(x, y, 7, 1); g.fillRect(x + 1, y + 1, 5, 1); g.fillRect(x + 2, y + 2, 3, 1); g.fillRect(x + 3, y + 3, 1, 1); } };
export const pressed = async guard => { await wait(guard); flush(); for (;;) { await frame(); if (hit('a') || hit('b') || takeTap()) return; } };
