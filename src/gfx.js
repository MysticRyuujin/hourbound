// Canvas, assets, font, windows.
import { ART } from './art.gen.js';
import { MON } from './data.js';
export const VW = 320, VH = 240;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const buf = mk(VW, VH), g = buf.getContext('2d');
g.imageSmoothingEnabled = false;
export const IMG = {};
export async function loadArt(progress) {
  let n = 0; const names = Object.keys(ART);
  await Promise.all(names.map(k => new Promise((ok, bad) => { const i = new Image(); i.onload = () => { const c = mk(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); IMG[k] = c; progress(++n / names.length); ok(); }; i.onerror = () => bad(new Error('art ' + k)); i.src = 'data:image/webp;base64,' + ART[k]; })));
}
// Hue rotation, saturation and lightness: one drawing, many foes and many dungeons.
export function recolor(src, [deg, sat, li]) {
  const c = mk(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dl = mx - mn, l = (mx + mn) / 2;
    let h = dl ? mx == r ? (gg - b) / dl + 6 : mx == gg ? (b - r) / dl + 2 : (r - gg) / dl + 4 : 0; h = (h * 60 + deg) % 360;
    const s = Math.min(1, (dl ? dl / (1 - Math.abs(2 * l - 1)) : 0) * sat), L = Math.min(1, l * (li < 1 ? li : 1 + (li - 1) * (1 - l))), a = s * Math.min(L, 1 - L);
    const f = n => { const k = (n + h / 30) % 12; return 255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
    p[i] = f(0); p[i + 1] = f(8); p[i + 2] = f(4);
  }
  x.putImageData(d, 0, 0); return c;
}
const cache = {};
export const cached = (k, f) => cache[k] ||= f();
export function monImg(id) { const o = MON[id]; let s = IMG['m_' + o.s]; if (o.big) s = cached('big' + o.s, () => { const c = mk(s.width * 2, s.height * 2), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(s, 0, 0, c.width, c.height); return c; }); return o.h ? cached('mon' + id, () => recolor(s, o.h)) : s; }
export const whiten = (src, col = '#fff') => { const c = mk(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; };
export const tile = (img, i, x, y, s = 16) => g.drawImage(img, i * s, 0, s, s, x, y, s, s);
export function cell(img, cx, cy, w, h, x, y, flip) {
  x = Math.round(x); y = Math.round(y);
  if (flip) { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(img, cx * w, cy * h, w, h, 0, 0, w, h); g.restore(); } else g.drawImage(img, cx * w, cy * h, w, h, x, y, w, h);
}
export { mk };

// ---- Font: 5x7 column bitmaps for ASCII 32-126, two hex digits per column ----
const F = '0000000000,005f,00070007,147f147f14,242a7f2a12,2313086462,3649562050,000807,1c2241,41221c,2a1c7f1c2a,08083e0808,8070,0808080808,6060,2010080402,3e5149453e,427f40,7249494946,2141494d33,1814127f10,2745454539,3c4a494931,4121110907,3649494936,464949291e,14,4034,0008142241,1414141414,0041221408,0201590906,3e415d594e,7c1211127c,7f49494936,3e41414122,7f4141413e,7f49494941,7f09090901,3e41415173,7f0808087f,417f41,2040413f01,7f08142241,7f40404040,7f021c027f,7f0408107f,3e4141413e,7f09090906,3e4151215e,7f09192946,2649494932,01017f0101,3f4040403f,1f2040201f,3f4038403f,6314081463,0304780403,6159494d43,7f4141,0204081020,41417f,0402010204,4040404040,030708,2054547840,7f28444438,3844444428,384444287f,3854545418,087e0902,18a4a49c78,7f08040478,447d40,2040403d,7f102844,417f40,7c04780478,7c08040478,3844444438,fc18242418,18242418fc,7c08040408,4854545424,043f4424,3c4040207c,1c2040201c,3c4030403c,4428102844,4c9090907c,4464544c44,083641,77,413608,0201020402'.split(',');
const glyphs = F.map((s, i) => { let c = s.match(/../g).map(h => parseInt(h, 16)); return i ? c : [0, 0, 0]; });
// Two-pixel stems wherever the letter shape survives it.
const THIN = new Set([...'#%&*@MWmw"|~$'].map(c => c.charCodeAt(0) - 32));
const bold = glyphs.map((c, i) => THIN.has(i) || !i ? c : [...c, 0].map((v, k) => v | (c[k - 1] || 0)));
const FONT = { widths: [], x: [] }; let atlas = {};
{ let x = 0; bold.forEach((c, i) => { FONT.x[i] = x; FONT.widths[i] = c.length; x += c.length + 1; }); FONT.total = x; }
function sheet(col) {
  return atlas[col] ||= (() => { const c = mk(FONT.total + 2, 10), x = c.getContext('2d');
    for (const [dx, dy, f] of [[1, 1, 'rgba(8,8,32,.85)'], [0, 0, col]]) { x.fillStyle = f; bold.forEach((gl, i) => gl.forEach((v, k) => { for (let b = 0; b < 8; b++) if (v >> b & 1) x.fillRect(FONT.x[i] + k + dx, b + dy, 1, 1); })); }
    return c; })();
}
export const cw = ch => (FONT.widths[ch.charCodeAt(0) - 32] ?? 4) + 1;
export const tw = s => { let w = 0; for (const c of String(s)) w += cw(c); return w; };
export function text(s, x, y, col = '#f4f0e4', align = 0) {
  s = String(s); x = Math.round(x - (align ? tw(s) * align : 0)); y = Math.round(y); window.__txt?.(s, x, y); const a = sheet(col);
  for (const c of s) { const i = c.charCodeAt(0) - 32, w = FONT.widths[i]; if (w == null) { x += 5; continue; } if (i) g.drawImage(a, FONT.x[i], 0, w + 1, 10, x, y, w + 1, 10); x += w + 1; }
  return x;
}
export function wrapText(s, w) {
  const out = [];
  for (const para of s.split('\n')) { let l = ''; for (const word of para.split(' ')) { const t = l ? l + ' ' + word : word; if (tw(t) > w && l) { out.push(l); l = word; } else l = t; } out.push(l); }
  return out;
}
export const GOLD = '#ffd674', DIM = '#8f94b8', RED = '#ff8a7a', GREEN = '#9df0a0', BLUE = '#9fd8ff', WHITE = '#f4f0e4';
export function win(x, y, w, h, title) {
  window.__txt?.(null, x, y, w, h);
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#262a63'); gr.addColorStop(1, '#10122f');
  g.fillStyle = '#07081a'; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2);
  g.fillStyle = '#c9a052'; g.fillRect(x + 2, y + 1, w - 4, h - 2); g.fillRect(x + 1, y + 2, w - 2, h - 4);
  g.fillStyle = '#f6e3a4'; g.fillRect(x + 2, y + 1, w - 4, 1); g.fillRect(x + 1, y + 2, 1, h - 5);
  g.fillStyle = '#07081a'; g.fillRect(x + 2, y + 2, w - 4, h - 4);
  g.fillStyle = gr; g.fillRect(x + 3, y + 3, w - 6, h - 6);
  g.fillStyle = '#f6e3a4'; for (const [a, b] of [[x + 2, y + 2], [x + w - 4, y + 2], [x + 2, y + h - 4], [x + w - 4, y + h - 4]]) g.fillRect(a, b, 2, 2);
  if (title) { const t = tw(title) + 8; g.fillStyle = '#07081a'; g.fillRect(x + 8, y - 3, t, 11); text(title, x + 12, y - 2, GOLD); }
}
export function gauge(x, y, w, v, m, col) { g.fillStyle = '#07081a'; g.fillRect(x, y, w, 3); g.fillStyle = col; g.fillRect(x, y, Math.ceil(w * Math.max(0, Math.min(1, v / (m || 1)))), 2); }
export function cursor(x, y) {
  const o = Math.floor(performance.now() / 220) % 2; x = Math.round(x) + o; y = Math.round(y); window.__txt?.('=>', x, y);
  // A small clock hand.
  g.fillStyle = '#07081a'; g.fillRect(x - 1, y + 1, 7, 5); g.fillRect(x + 5, y, 3, 7); g.fillRect(x + 8, y + 1, 2, 5); g.fillRect(x + 9, y + 2, 2, 3);
  g.fillStyle = GOLD; g.fillRect(x, y + 2, 6, 3); g.fillRect(x + 6, y + 1, 1, 5); g.fillRect(x + 7, y + 2, 2, 3); g.fillStyle = '#fff6cf'; g.fillRect(x, y + 2, 7, 1); g.fillRect(x + 9, y + 3, 1, 1);
}
export const fill = (c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; };
