import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { REPO, HERE, DIR as ROOT, PORT, HOST as ORIGIN, ADMIN, roster, token } from './room.mjs';
const { chromium } = (() => { try { return createRequire((process.env.PW || REPO) + '/x.js')('playwright-core'); } catch { console.error('Set PW to a folder that has node_modules/playwright-core.'); process.exit(1); } })();

// The host reads the game one time, so a build during a run does not change the game under the players.
const GAME = fs.readFileSync(process.env.GAME || path.join(REPO, 'dist/index.html')), inpage = () => fs.readFileSync(path.join(HERE, 'inpage.js'), 'utf8');
const KEYS = ['up', 'down', 'left', 'right', 'a', 'b', 'menu'], MAXKEYS = 40;
const sessions = {};

async function open(name) {
  const s = sessions[name] ||= { name, calls: 0, left: 0, sitting: 0, chain: Promise.resolve(), last: null };
  if (s.page && !s.page.isClosed()) return s;
  if (s.ctx) await s.ctx.close().catch(() => { });
  s.ctx = await chromium.launchPersistentContext(path.join(ROOT, 'state', name), { headless: true, viewport: { width: 640, height: 480 }, args: ['--mute-audio'] });
  await s.ctx.addInitScript(() => { window.__dev = 1; window.__ff = 1; });
  s.page = s.ctx.pages()[0] || await s.ctx.newPage();
  s.page.on('pageerror', e => log(name, { pageerror: String(e) }));
  await s.page.goto(ORIGIN + '/game/');
  await s.page.waitForFunction(() => window.__U, null, { timeout: 30000 });
  await s.page.addScriptTag({ content: inpage() });
  await s.page.evaluate(() => window.__H.boot());
  return s;
}
const dir = name => { const d = path.join(ROOT, 'logs', name); fs.mkdirSync(path.join(d, 'shots'), { recursive: true }); return d; };
const log = (name, o) => fs.appendFileSync(path.join(dir(name), 'actions.jsonl'), JSON.stringify({ t: new Date().toISOString(), ...o }) + '\n');
const shot = s => s.page.locator('#c').screenshot({ type: 'png' });

function parseKeys(str) {
  const out = [];
  for (const t of String(str || '').toLowerCase().split(/[\s,]+/).filter(Boolean)) {
    const m = t.match(/^([a-z]+)(?:\*(\d+))?$/); if (!m || !KEYS.includes(m[1])) throw Error(`"${t}" is not a button. The buttons are: ${KEYS.join(', ')}. Repeat one with *, as in up*4.`);
    for (let i = 0; i < (+m[2] || 1); i++) out.push(m[1]);
  }
  if (!out.length) throw Error('Give one or more buttons.'); if (out.length > MAXKEYS) throw Error(`At most ${MAXKEYS} button presses in one call.`);
  return out;
}
const text = r => [...(r.head ? [r.head] : []), ...(r.story?.length ? ['Text that came and went:', ...r.story] : []), 'The screen now:', ...r.screen].join('\n');

async function act(s, tool, args) {
  if (tool != 'look' && s.left <= 0) return { text: 'This sitting is over. The game does not take input now. Write your notes and end your turn.' };
  let r, image;
  if (tool == 'press') {
    const keys = parseKeys(args.keys); r = await s.page.evaluate(k => window.__H.press(k), keys);
    r.head = `Pressed: ${keys.slice(0, r.done).join(' ')}` + (r.left ? `. NOT pressed: ${keys.slice(r.done).join(' ')}` : '') + (r.why ? `. Stopped, because ${r.why}.` : '.');
  } else if (tool == 'wait') { const n = Math.max(1, Math.min(20, +args.seconds || 2)); r = await s.page.evaluate(f => window.__H.wait(f), Math.round(n * 60)); r.head = `Waited ${n} s.`; }
  else if (tool == 'look') { r = await s.page.evaluate(() => window.__H.look()); if (args.picture) image = (await shot(s)).toString('base64'); }
  else throw Error('No such tool.');
  let t = text(r);
  if (tool != 'look') { s.left--; if (s.left == 12) t += '\n\n[Note from the room: about 12 actions remain in this sitting. Get to a safe point, save if the game lets you, and write your notes.]'; if (s.left <= 0) t += '\n\n[Note from the room: this sitting is over. Write your notes now and end your turn.]'; }
  return { text: t, image };
}

async function call(name, tool, args = {}) {
  let s = await open(name); const n = ++s.calls;
  let out;
  try { out = await act(s, tool, args); }
  catch (e) {
    const usage = /button|At most|No such tool/.test(e.message);
    if (usage) out = { text: 'Not done: ' + e.message };
    else { log(name, { n, crash: String(e.stack || e) }); await s.page.close().catch(() => { }); s = await open(name); out = { text: 'The game page stopped and was loaded again. You are at the title screen. Continue from your last save.\n' + text(await s.page.evaluate(() => window.__H.look())) }; }
  }
  s.last = await s.page.evaluate(() => window.__H.status()).catch(() => null);
  log(name, { n, sitting: s.sitting, left: s.left, tool, args, text: out.text, st: s.last });
  if (n % 40 == 0) fs.writeFileSync(path.join(dir(name), 'shots', String(n).padStart(6, '0') + '.png'), await shot(s));
  return out;
}

const body = req => new Promise(r => { let b = ''; req.on('data', c => b += c); req.on('end', () => r(b ? JSON.parse(b) : {})); });
const byToken = t => Object.keys(roster()).find(k => token(k) == t);
http.createServer(async (req, res) => {
  const send = (code, o, type = 'application/json') => { res.writeHead(code, { 'content-type': type }); res.end(type == 'application/json' ? JSON.stringify(o) : o); };
  try {
    const u = new URL(req.url, ORIGIN);
    if (u.pathname == '/game/') return send(200, GAME, 'text/html; charset=utf-8');
    if (u.pathname == '/call' && req.method == 'POST') {
      const b = await body(req), name = byToken(b.token); if (!name) return send(403, { text: 'Unknown player.' });
      const s = sessions[name] ||= { name, calls: 0, left: 0, sitting: 0, chain: Promise.resolve(), last: null };
      const p = s.chain.then(() => call(name, b.tool, b.args)); s.chain = p.catch(() => { }); return send(200, await p);
    }
    if (['/sitting', '/reopen', '/eval', '/status'].includes(u.pathname) && req.headers['x-admin'] != ADMIN) return send(403, {});
    if (u.pathname == '/sitting' && req.method == 'POST') { const b = await body(req); if (!roster()[b.name]) return send(404, {}); const s = await open(b.name); s.sitting = b.n; s.left = b.limit; log(b.name, { sitting: b.n, limit: b.limit }); return send(200, { ok: 1, st: s.last }); }
    if (u.pathname == '/eval' && req.method == 'POST') { const b = await body(req), s = await open(b.name); return send(200, { r: await s.page.evaluate(b.js) }); }
    if (u.pathname == '/reopen' && req.method == 'POST') { const b = await body(req), s = sessions[b.name]; if (s?.page) await s.page.close().catch(() => { }); return send(200, { ok: 1 }); }
    if (u.pathname == '/status') return send(200, Object.fromEntries(Object.values(sessions).map(s => [s.name, { calls: s.calls, sitting: s.sitting, left: s.left, st: s.last }])));
    send(404, {});
  } catch (e) { send(500, { text: 'The room had a problem: ' + e.message }); }
}).listen(PORT, '127.0.0.1', () => console.log('host on ' + ORIGIN));
process.on('SIGTERM', async () => { for (const s of Object.values(sessions)) await s.ctx?.close().catch(() => { }); process.exit(0); });
