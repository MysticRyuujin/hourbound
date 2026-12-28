// Runs player.mjs in a sandboxed browser and takes commands through files in a folder: in.txt, out.txt.
// It keeps the journey in state.json and each battle in battles.jsonl, and continues from there after a restart.
import { boot } from './harness.mjs'; import { execFileSync } from 'node:child_process'; import { readFileSync, writeFileSync, appendFileSync, existsSync, renameSync, unlinkSync } from 'node:fs';
const dir = process.argv[2]; if (existsSync(dir + '/stop')) unlinkSync(dir + '/stop'); const T = await boot(); await T.page.mouse.click(480, 300);
const src = execFileSync('bun', ['build', new URL('./player.mjs', import.meta.url).pathname, '--target=browser', '--format=iife'], { maxBuffer: 1e9 }).toString();
await T.f.evaluate(src);
const keep = async () => { const k = await T.f.evaluate(() => window.__keep()); for (const b of k.done) appendFileSync(dir + '/battles.jsonl', JSON.stringify(b) + '\n'); if (k.state) { writeFileSync(dir + '/state.tmp', JSON.stringify(k.state)); renameSync(dir + '/state.tmp', dir + '/state.json'); } };
if (existsSync(dir + '/state.json')) console.log(await T.f.evaluate(s => window.__resume(s), JSON.parse(readFileSync(dir + '/state.json', 'utf8')))); console.log('ready ' + dir);
for (;;) {
  await new Promise(r => setTimeout(r, 40)); if (existsSync(dir + '/stop')) break; if (!existsSync(dir + '/in.txt')) continue; const list = readFileSync(dir + '/in.txt', 'utf8').split('\n').filter(l => l.trim()); unlinkSync(dir + '/in.txt'); const out = [];
  for (const c of list) { let o, halt = 1; try { if (c == 'shot') { await T.f.evaluate(() => window.__U.start.draw()); await T.shot(dir + '/shot.png'); o = 'saved shot.png'; halt = 0; } else { o = await T.f.evaluate(c => window.__cmd(c), c); halt = await T.f.evaluate(() => window.__halt); } await keep(); } catch (e) { o = 'ERROR ' + e.message.slice(0, 400); }
    if (T.errors.length) o += '\nPAGE ERRORS ' + T.errors.splice(0).join('\n'); out.push(`> ${c}\n${o}`); if (halt) { if (c != list.at(-1)) out.push('(the later commands did not run)'); break; } }
  writeFileSync(dir + '/out.tmp', out.join('\n') + '\n'); renameSync(dir + '/out.tmp', dir + '/out.txt');
}
await T.end(); process.exit(0);
