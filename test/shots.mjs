import { boot } from './harness.mjs';
const out = process.argv[2]; const T = await boot(); const { page, key, shot, f } = T; const w = n => page.waitForTimeout(n);
await f.evaluate(() => document.querySelector('canvas').focus()); await page.mouse.click(480, 300);
await w(900); await w(800); await shot(out + '/01.png'); await key('Enter'); await w(900); await shot(out + '/02.png'); await key('KeyZ', 5, 250); await w(700); await shot(out + '/03.png'); await key('Escape'); await w(3500); await shot(out + '/04.png');
await key('ArrowUp', 1); await page.keyboard.down('ArrowUp'); await w(900); await page.keyboard.up('ArrowUp'); await shot(out + '/05.png'); await key('KeyZ'); await w(900); await shot(out + '/06.png');
console.log(T.errors); await T.end();
