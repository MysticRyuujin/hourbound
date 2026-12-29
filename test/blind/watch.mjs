import fs from 'node:fs';
import path from 'node:path';
import { DIR as ROOT, roster, lines } from './room.mjs';
const names = Object.keys(roster()).filter(n => fs.existsSync(path.join(ROOT, 'logs', n, 'sittings.jsonl')) || fs.existsSync(path.join(ROOT, 'logs', n, 'runner.log')));
const read = n => lines(path.join(ROOT, 'logs', n, 'sittings.jsonl'));
const acts = n => { const f = path.join(ROOT, 'logs', n, 'actions.jsonl'); if (!fs.existsSync(f)) return null; const l = fs.readFileSync(f, 'utf8').trim().split('\n'); for (let i = l.length - 1; i >= 0; i--) { try { const j = JSON.parse(l[i]); if (j.st?.flags) return { ...j.st, n: j.n, sitting: j.sitting, t: j.t }; } catch { } } return null; };
const total = () => names.reduce((s, n) => s + read(n).length, 0), wait = +(process.argv[2] || 0), t0 = Date.now(), base = total();
while (wait && total() == base && Date.now() - t0 < wait * 60000) await new Promise(r => setTimeout(r, 15000));
for (const n of names) {
  const s = read(n), a = acts(n), last = s[s.length - 1], cost = s.reduce((x, r) => x + (r.cost || 0), 0);
  console.log(`${n}: sittings ${s.length}, calls ${a?.n ?? 0}, $${cost.toFixed(2)}, ${a ? `${a.map}:${a.floor} (${a.x},${a.y}) lv ${a.lv} hours ${a.hours} flags[${a.flags.length}] ${a.flags.slice(-6).join(',')} defeats ${a.defeats} gt ${Math.round(a.time / 3600)}m` : ''}${last?.final ? ' FINISHED' : ''}${last?.err ? ' ERR ' + last.sub : ''}${s.some(r => r.denied?.length) ? ' DENIED:' + s.flatMap(r => r.denied || []).length : ''}`);
}
