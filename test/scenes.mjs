// Screens of each dungeon theme and town, for a visual check.
import { boot } from './harness.mjs'; const out = process.argv[2];
const T = await boot({}), { page, f, key, shot } = T, w = n => page.waitForTimeout(n);
await f.evaluate(() => { window.__noenc = 1; }); await page.mouse.click(480, 100); await w(1800); await key('Enter'); await w(700); await key('KeyZ', 5, 200); await w(500); await key('Escape'); await w(1500); await f.waitForFunction(() => window.__F && !window.__F.debug.busy, null, { timeout: 25000 });
for (const id of (process.argv[3] || 'observatory,mire,barrow,cinder,frostfang,trial,sunken,tower,void,cloudrest,harrowgate,delver').split(',')) { await f.evaluate(i => window.__F.warp(i, 0), id); await w(2600); await shot(`${out}/z_${id}.png`); }
console.log('errors', T.errors); await T.end(); process.exit(T.errors.length ? 1 : 0);
