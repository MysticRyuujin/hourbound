// Runs dist/index.html in a sandboxed iframe like the one on 1mbgame.com. That needs PW, a folder with playwright-core.
// Without PW, cdp.mjs runs the page in an installed browser.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { boot as cdp, CSP } from './cdp.mjs';
export async function boot(o = {}) {
  if (!process.env.PW) return cdp(o);
  const { w = 960, h = 720, dev = true, touch = false, dpr = 1 } = o;
  const { chromium } = createRequire(process.env.PW + '/x.js')('playwright-core');
  const html = readFileSync(new URL('../dist/index.html', import.meta.url));
  const srv = createServer((q, r) => { if (q.url == '/g') { r.setHeader('content-security-policy', CSP); r.setHeader('content-type', 'text/html'); r.end(html); } else { r.setHeader('content-type', 'text/html'); r.end(q.url == '/' ? '<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0"><iframe src="/g" sandbox="allow-scripts allow-pointer-lock" style="border:0;width:100vw;height:100vh"></iframe>' : ''); } }).listen(0);
  const br = await chromium.launch({ executablePath: homedir() + '/.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell', args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: dpr }); const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.stack || e.message)); page.on('console', m => { if (m.type() == 'error') errors.push(m.text()); }); page.on('request', q => { if (!q.url().startsWith('http://localhost') && !q.url().startsWith('data:') && !q.url().startsWith('blob:')) errors.push('REQUEST ' + q.url()); });
  if (dev) await page.addInitScript(() => { window.__dev = 1; });
  await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForTimeout(700);
  const f = page.frames()[1];
  const shot = n => page.screenshot({ path: n });
  const load = n => f.evaluate(execFileSync('bun', ['build', new URL(n, import.meta.url).pathname, '--target=browser', '--format=iife'], { maxBuffer: 1e9 }).toString());
  return { page, f, errors, shot, load, key: async (k, n = 1, d = 110) => { for (let i = 0; i < n; i++) { await page.keyboard.down(k); await page.waitForTimeout(45); await page.keyboard.up(k); await page.waitForTimeout(d); } }, end: async () => { await br.close(); srv.close(); } };
}
