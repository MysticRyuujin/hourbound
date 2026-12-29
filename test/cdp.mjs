// Runs the game in an installed Chromium browser through the DevTools protocol. It needs only Node 22 or later.
// It has the parts of the Playwright interface that the tests use. The page has the sandbox rules of the contest site, but no iframe.
import { createServer } from 'node:http'; import { spawn } from 'node:child_process'; import { tmpdir, homedir } from 'node:os'; import { join, extname, resolve, sep } from 'node:path';
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
const root = resolve(import.meta.dirname, '..'), wait = n => new Promise(r => setTimeout(r, n));
const APPS = ['Google Chrome', 'Chromium', 'Brave Browser', 'Microsoft Edge'].flatMap(n => ['', homedir()].map(h => `${h}/Applications/${n}.app/Contents/MacOS/${n}`));
const BINS = (process.env.PATH || '').split(':').flatMap(d => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'brave-browser', 'microsoft-edge'].map(n => join(d, n)));
function browser() { const b = process.env.BROWSER_BIN || [...APPS, ...BINS].find(existsSync); if (!b) throw Error('No Chromium browser found. Set BROWSER_BIN to its program file.'); return b; }
// src/art.gen.js exists only after a build. The shipped page holds the same pictures.
function art() { const f = root + '/src/art.gen.js'; if (existsSync(f)) return readFileSync(f); const m = readFileSync(root + '/dist/index.html', 'utf8').matchAll(/([A-Za-z_$][\w$]*):"(UklGR[\w+/=]+)"/g); return `export const ART=${JSON.stringify(Object.fromEntries([...m].map(a => [a[1], a[2]])))};`; }
function serve(sandbox) {
  const page = () => process.env.SRC ? readFileSync(root + '/src/index.html', 'utf8').replace('<script>/*JS*/</script>', () => '<script type="module" src="/src/main.js"></script>') : readFileSync(root + '/dist/index.html');
  return createServer((q, r) => {
    const u = q.url.split('?')[0], f = resolve(root, '.' + u), js = ['.js', '.mjs'].includes(extname(f)) && ['src', 'test'].some(d => f.startsWith(join(root, d) + sep));
    try { const b = u == '/' ? page() : u == '/src/art.gen.js' ? art() : js ? readFileSync(f) : null; if (b == null) throw 0; r.setHeader('content-type', u == '/' ? 'text/html' : 'text/javascript'); r.setHeader('access-control-allow-origin', '*'); if (u == '/') r.setHeader('content-security-policy', sandbox ? CSP : CSP.replace(/^sandbox[^;]*; /, '')); r.end(b); } catch { r.statusCode = 404; r.end(); }
  }).listen(0, '127.0.0.1');
}
export const CSP = "sandbox allow-scripts allow-pointer-lock; default-src 'self' 'unsafe-inline' blob: data:; connect-src 'none'";
// Without the sandbox, the page can use localStorage.
export async function boot({ w = 960, h = 720, dev = true, touch = false, dpr = 1, sandbox = true } = {}) {
  const bin = browser(), srv = serve(sandbox); await new Promise(r => srv.once('listening', r)); const url = `http://127.0.0.1:${srv.address().port}/`;
  const dir = mkdtempSync(join(tmpdir(), 'hourbound-')), br = spawn(bin, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const gone = new Promise(r => br.once('close', r)), kill = () => br.kill(); process.once('exit', kill);
  const base = await new Promise((ok, no) => { let s = ''; const t = setTimeout(() => { br.kill(); no(Error('The browser did not start: ' + s.slice(-500))); }, 30000); br.once('error', no); br.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/([^/\s]+)\//); if (m) { clearTimeout(t); ok('http://' + m[1]); } }); br.once('exit', () => { clearTimeout(t); no(Error('The browser stopped: ' + s.slice(-500))); }); });
  let tab; for (let i = 0; i < 100 && !tab; i++) { tab = (await (await fetch(base + '/json')).json()).find(t => t.type == 'page'); if (!tab) await wait(100); } if (!tab) throw Error('The browser has no page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl), calls = new Map(), errors = []; let id = 0; await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = e => { const m = JSON.parse(e.data), p = m.params; if (m.id) { const [ok, no] = calls.get(m.id); calls.delete(m.id); m.error ? no(Error(m.error.message)) : ok(m.result); } else if (m.method == 'Runtime.exceptionThrown') errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text); else if (m.method == 'Runtime.consoleAPICalled' && p.type == 'error') errors.push(p.args.map(a => a.value ?? a.description).join(' ')); else if (m.method == 'Network.requestWillBeSent' && !/^(data|blob):/.test(p.request.url) && !p.request.url.startsWith(url)) errors.push('REQUEST ' + p.request.url); };
  ws.onclose = () => { for (const [, no] of calls.values()) no(Error('The browser closed')); calls.clear(); };
  const send = (method, params = {}) => new Promise((ok, no) => { calls.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params })); });
  for (const d of ['Runtime', 'Page', 'Network']) await send(d + '.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: touch }); if (touch) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  if (dev) await send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__dev = 1' });
  await send('Page.navigate', { url }); await wait(1000);
  const evaluate = async (x, arg) => { const r = await send('Runtime.evaluate', { expression: typeof x == 'function' ? `(${x})(${JSON.stringify(arg) ?? ''})` : x, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const waitForFunction = async (fn, arg, { timeout = 30000 } = {}) => { for (const t = Date.now(); !await evaluate(`!!(${fn})(${JSON.stringify(arg ?? null)})`); await wait(50)) if (Date.now() - t > timeout) throw Error('Timeout: ' + fn); };
  const tap = async (x, y) => { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const VK = { Enter: 13, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 }, press = type => code => send('Input.dispatchKeyEvent', { type, code, key: code.replace(/^Key/, '').replace(/^.$/, c => c.toLowerCase()), windowsVirtualKeyCode: VK[code] || code.charCodeAt(3) || 0 });
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }), keyboard = { down: press('rawKeyDown'), up: press('keyUp') };
  const f = { evaluate, waitForFunction, locator: s => ({ tap: async () => tap(...await evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, s)) }) };
  const page = { ...f, keyboard, touchscreen: { tap }, mouse: { click: async (x, y) => { await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); } }, waitForTimeout: wait, viewportSize: () => ({ width: w, height: h }) };
  return {
    page, f, errors, shot: async n => writeFileSync(n, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64')),
    key: async (k, n = 1, d = 110) => { for (let i = 0; i < n; i++) { await keyboard.down(k); await wait(45); await keyboard.up(k); await wait(d); } },
    load: n => evaluate(`import('/test/${n}').then(() => {})`),
    end: async () => { await send('Browser.close').catch(() => { }); await Promise.race([gone, wait(3000)]); br.kill(); process.off('exit', kill); ws.close(); srv.close(); srv.closeAllConnections(); rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); },
  };
}
