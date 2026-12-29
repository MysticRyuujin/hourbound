import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { HERE, DIR as ROOT, HOST as host, admin, roster, token, lines } from './room.mjs';

const name = process.argv[2], P = roster()[name]; if (!P?.model) throw Error('no such player: ' + name);
const cwd = path.join(ROOT, 'runs', name), logs = path.join(ROOT, 'logs', name); fs.mkdirSync(cwd, { recursive: true }); fs.mkdirSync(logs, { recursive: true });
const sittings = path.join(logs, 'sittings.jsonl'), done = () => lines(sittings);
const mcp = path.join(logs, 'mcp.json'); fs.writeFileSync(mcp, JSON.stringify({ mcpServers: { game: { command: process.execPath, args: [path.join(HERE, 'mcp.mjs')], env: { GAME_HOST: host, GAME_TOKEN: token(name) } } } }));
const sys = path.join(logs, 'system.md'); fs.writeFileSync(sys, fs.readFileSync(path.join(HERE, 'player.md'), 'utf8') + '\n# You, in this play test\n\n' + P.persona + '\n');
const post = async (p, b) => (await fetch(host + p, { method: 'POST', headers: admin, body: JSON.stringify(b) })).json();
const status = async () => (await (await fetch(host + '/status', { headers: admin })).json())[name]?.st;
const sleep = ms => new Promise(r => setTimeout(r, ms));

function sit(prompt, budget) {
  return new Promise(res => {
    const args = ['-p', prompt, '--model', P.model, '--restricted', '--strict-mcp-config', '--mcp-config', mcp, '--tools', 'Read,Write,Edit', '--allowedTools', 'mcp__game__press,mcp__game__look,mcp__game__wait,Read,Write,Edit', '--permission-prompts', 'none', '--system-prompt-file', sys, '--output-format', 'json', '--no-session-persistence', '--disable-slash-commands', '--max-budget-usd', String(budget), ...(P.effort ? ['--effort', P.effort] : [])];
    const c = spawn('claude', args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] }); let out = '', err = '';
    c.stdout.on('data', d => out += d); c.stderr.on('data', d => err += d);
    c.on('close', code => { let j = null; try { j = JSON.parse(out); } catch { } res({ code, j, out: j ? '' : out.slice(-2000), err: err.slice(-2000) }); });
  });
}

const limit = +process.env.LIMIT || P.limit || 150, max = +process.env.MAX || P.max || 80, budget = +process.env.BUDGET || P.budget || 8;
let fails = 0;
for (let n = done().length + 1; n <= max; n++) {
  if (fs.existsSync(path.join(logs, 'stop'))) { console.log('stop file found'); break; }
  const first = n == 1 && !fs.existsSync(path.join(cwd, 'notes.md')), st0 = (await post('/sitting', { name, n, limit })).st;
  const prompt = first
    ? `This is sitting ${n}, your first. The game is at its title screen. Start a new game. ${P.start} Create notes.md and diary.md as you go. You have ${limit} game actions in this sitting.`
    : `This is sitting ${n}. Read notes.md first, then use look to see where the game is, and continue your journey. You have ${limit} game actions in this sitting.`;
  const nf = path.join(logs, 'nudge.txt'), nudge = fs.existsSync(nf) ? fs.readFileSync(nf, 'utf8').trim() : ''; if (nudge) fs.renameSync(nf, path.join(logs, `nudge.used.${n}.txt`));
  const t0 = Date.now(), r = await sit(prompt + (nudge ? '\n\n' + nudge : ''), budget), st = await status();
  const rec = { n, nudged: nudge ? 1 : undefined, t: new Date().toISOString(), min: +((Date.now() - t0) / 60000).toFixed(1), code: r.code, cost: r.j?.total_cost_usd, turns: r.j?.num_turns, err: r.j?.is_error || undefined, sub: r.j?.subtype, result: r.j?.result ?? r.out, stderr: r.err || undefined, denied: r.j?.permission_denials?.map(d => d.tool_name + ' ' + JSON.stringify(d.tool_input).slice(0, 200)), model: Object.keys(r.j?.modelUsage || {}), usage: r.j?.usage && { in: r.j.usage.input_tokens, out: r.j.usage.output_tokens, cr: r.j.usage.cache_read_input_tokens, cc: r.j.usage.cache_creation_input_tokens }, st };
  fs.appendFileSync(sittings, JSON.stringify(rec) + '\n');
  console.log(`[${name}] sitting ${n}: ${rec.min} min, $${(rec.cost || 0).toFixed(2)}, turns ${rec.turns}, at ${st?.map}:${st?.floor} lv ${st?.lv} flags ${st?.flags?.length} ${rec.err ? 'ERROR ' + rec.sub : ''}`);
  if (r.code != 0 || !r.j || r.j.is_error && !/budget|max_turns/.test(r.j.subtype || '')) { if (++fails >= 4) { console.log(`[${name}] stopped after repeated failures`); break; } await sleep(60000 * fails * 2); continue; }
  fails = 0;
  if (st?.flags?.includes('ended')) {
    await post('/sitting', { name, n: n + 1, limit: 40 });
    const fin = await sit(`The game is at its end. This is the last sitting. If the ending still plays, go on until you see THE END. Read notes.md and diary.md. Then write review.md: your review of the game as the player you are. Cover: how much fun it was and why, the story, the difficulty and the balance, the battles and bosses, the classes and party you used, the puzzles, finding your way, the look and feel, the worst moments, anything that seemed broken, and what you want changed. Give a score out of 10. Be honest and specific.`, budget);
    fs.appendFileSync(sittings, JSON.stringify({ n: n + 1, final: 1, cost: fin.j?.total_cost_usd, result: fin.j?.result ?? fin.out }) + '\n'); console.log(`[${name}] FINISHED the game in ${n} sittings`); break;
  }
}
console.log(`[${name}] runner ends. Total cost $${done().reduce((s, r) => s + (r.cost || 0), 0).toFixed(2)}`);
