// Gamepad, focus and letter-dialog behaviour in the real build.
import assert from 'node:assert/strict'; import { boot } from './harness.mjs';
const T = await boot({}), { page, f, key } = T, w = n => page.waitForTimeout(n);
await f.evaluate(() => { window.__noenc = 1; window.pad = null; navigator.getGamepads = () => [null, window.pad]; window.btn = (...on) => window.pad = { axes: [0, 0], buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: on.includes(i) })) }; });
const tapPad = async b => { await f.evaluate(b => window.btn(b), b); await w(80); await f.evaluate(() => window.btn()); await w(250); };
const open = () => f.evaluate(() => !document.querySelector('#box').hidden);
await page.mouse.click(480, 100); await w(1800); await tapPad(13); await tapPad(0); await w(300); assert.ok(await open(), 'letter dialog opens'); await tapPad(1); assert.ok(!await open(), 'B closes the dialog');
await key('Enter'); await w(700); await key('KeyZ', 5, 200); await w(500); await key('Escape'); await w(1500); await f.waitForFunction(() => window.__F && !window.__F.debug.busy, null, { timeout: 25000 }); await w(1500);
const pos = () => f.evaluate(() => window.__F.G.x + ',' + window.__F.G.y);
const start = await pos(); await f.evaluate(() => window.btn(13)); await w(500); await f.evaluate(() => window.pad = null); await w(500); const a = await pos(); assert.notEqual(a, start, 'pad moves the party'); await w(600); assert.equal(await pos(), a, 'disconnect stops the party');
await page.keyboard.down('ArrowUp'); await w(300); await f.evaluate(() => window.dispatchEvent(new Event('blur'))); await w(400); const c = await pos(); await w(500); assert.equal(await pos(), c, 'blur stops the party'); await page.keyboard.up('ArrowUp');
assert.deepEqual(await f.evaluate(async () => { const F = window.__F; await F.leave(); const r = [F.canSave(), F.canCamp()]; F.G.mode = 'air'; r.push(F.canSave(), F.canCamp()); F.G.mode = 'walk'; return r; }), [true, true, false, false]);
assert.deepEqual(T.errors, []); console.log('input ok'); await T.end();
