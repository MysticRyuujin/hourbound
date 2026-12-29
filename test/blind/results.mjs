import path from 'node:path';
import { DIR, roster, lines } from './room.mjs';
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(roster()).filter(n => n != 'probe');
const STEPS = ['corvane', 'met', 'ship', 'bogmaw', 'canal', 'mourne', 'solgarr', 'rimewarden', 'airship', 'hourwyrm', 'thalassa', 'journal', 'nyxathor', 'midnight', 'betrayed', 'refused', 'oath', 'echo0', 'echo1', 'echo2', 'echo3', 'ended'];
for (const n of names) {
  const sit = lines(path.join(DIR, 'logs', n, 'sittings.jsonl')), act = lines(path.join(DIR, 'logs', n, 'actions.jsonl')), last = act.findLast(a => a.st && a.st.flags)?.st || {};
  const cost = sit.reduce((a, r) => a + (r.cost || 0), 0), min = sit.reduce((a, r) => a + (r.min || 0), 0), denied = sit.reduce((a, r) => a + (r.denied || []).length, 0);
  const tools = {}; for (const a of act) if (a.tool) tools[a.tool] = (tools[a.tool] || 0) + 1;
  console.log(`\n${n}: ${sit.length} sittings, ${act.length} calls (${Object.entries(tools).map(([k, v]) => k + ' ' + v).join(', ')}), ${Math.round(min)} min, $${cost.toFixed(2)}, refused tool calls ${denied}, nudged sittings ${sit.filter(r => r.nudged).map(r => r.n).join(',') || 'none'}`);
  console.log(`  now: ${last.map}:${last.floor} lv ${last.lv} gold ${last.gold} hours ${last.hours} defeats ${last.defeats} game time ${Math.round((last.time || 0) / 3600)} min steps ${last.steps}`);
  const seen = new Set(); let prev = null, d = 0, still = null;
  for (const a of act) {
    const s = a.st; if (!s || !s.flags) continue;
    // Steps do not change in a battle, so the first record after the last step has the levels from before a boss.
    if (!prev || s.steps != prev.steps) still = s;
    if (prev && s.defeats > d) console.log(`  defeat ${s.defeats} in sitting ${a.sitting} at ${prev.map}:${prev.floor} lv ${prev.lv}`); d = Math.max(d, s.defeats || 0);
    for (const k of s.flags) if (!seen.has(k)) { seen.add(k); if (STEPS.includes(k)) console.log(`  ${k.padEnd(11)} sitting ${String(a.sitting).padStart(2)}  lv ${still.lv}  game ${Math.round(s.time / 3600)} min  gold ${s.gold}`); }
    prev = s;
  }
}
