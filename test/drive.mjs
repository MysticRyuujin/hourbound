// The tests step the game by hand, so that they do not wait for real time.
import * as D from '../src/dev.js';
const U = window.__U; window.__ff = 1;
const ch = new MessageChannel(); let res = null; ch.port1.onmessage = () => res(); const next = () => new Promise(r => { res = r; ch.port2.postMessage(0); });
const step = async (n = 1) => { while (n-- > 0) { U.start.step(); await next(); } };
const tap = async (k, n = 1) => { while (n-- > 0) { U.press(k); await step(2); U.release(k); await step(2); } };
const screen = () => { const t = []; window.__txt = s => { if (s != null && s.trim()) t.push(s); }; U.start.draw(); window.__txt = null; return t.join(' | '); };
const F = () => window.__F, box = () => document.getElementById('box');
const until = async (ok, k = 'a', max = 6000) => { for (let i = 0; i < max; i++) { if (await ok()) return; if (!box().hidden) box().querySelectorAll('button')[1].click(); await tap(k); } throw Error('gave up: ' + ok + ' on ' + screen().slice(0, 300)); };
const idle = k => until(() => !F().debug.busy && !F().debug.moving, k);
const walk = async d => { U.press(d); await step(2); U.release(d); while (F().debug.moving) await step(1); await step(1); };
const seen = async (ok, max = 3000) => { for (let i = 0; i < max; i++) { if (await ok()) return true; await step(1); } return false; };
// The title must have no saves, or the first row is not "New journey".
const begin = async () => { await step(200); await tap('a'); await step(60); await tap('a'); await step(60); for (let i = 0; i < 9 && !F(); i++) { await tap('a'); await step(25); } for (let i = 0; i < 20 && !F(); i++) { await tap('b'); await step(40); } while (!F()) await step(10); await idle(); };
const face = (x, y) => { const g = F().G, o = [[0, 1, 'up'], [0, -1, 'down'], [1, 0, 'left'], [-1, 0, 'right']].find(([a, b]) => !F().debug.blocked(x + a, y + b)); F().debug.place(g.map, g.floor, [x + o[0], y + o[1], o[2]]); };
window.__T = { D, step, tap, screen, until, idle, begin, face, walk, seen };
