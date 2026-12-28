// Plays the whole game from the title to the ending. It walks real paths in every town and dungeon,
// fights every encounter, buys gear with earned gold, and reports the party level at each boss.
import { boot } from './harness.mjs';
import { execFileSync } from 'node:child_process';
const out = process.argv[2], party = (process.argv[3] || '0,1,3,4').split(',').map(Number); const T = await boot(); const { page, f, errors } = T;
await page.mouse.click(480, 300);
const src = execFileSync('bun', ['build', new URL('./bot.mjs', import.meta.url).pathname, '--target=browser', '--format=iife'], { maxBuffer: 1e9 }).toString();
await f.evaluate(([p, h]) => { window.__party = p; window.__hard = h; }, [party, process.argv[4] == 'hard']); await f.evaluate(src);
let last = 0; const t0 = Date.now(); let nshot = 0;
for (;;) {
  await page.waitForTimeout(300); const r = await f.evaluate(() => { const b = window.__bot; const l = b.log.slice(b.sent || 0); b.sent = b.log.length; return { l, done: b.done, shot: b.shot }; });
  r.l.forEach(l => console.log(l)); if (r.shot) { await T.shot(`${out}/p${String(nshot++).padStart(2, '0')}_${r.shot}.png`); await f.evaluate(() => { window.__bot.shot = null; }); }
  if (errors.length) { console.log('ERRORS', errors.slice(0, 3)); await T.shot(out + '/err.png'); break; } if (r.done) break; if (Date.now() - t0 > 560000) { console.log('TIMEOUT'); await T.shot(out + '/timeout.png'); break; }
}
console.log('wall seconds', (Date.now() - t0) / 1000 | 0); await T.end(); process.exit(errors.length ? 1 : 0);
