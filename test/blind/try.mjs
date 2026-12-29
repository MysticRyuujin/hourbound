// One call by hand, for a check of the room: node test/blind/try.mjs <player> look|press|wait|status|sitting|reopen|eval|patch [arguments]
import fs from 'node:fs';
import path from 'node:path';
import { HERE, DIR, HOST as host, admin, token } from './room.mjs';
const [name, tool, ...rest] = process.argv.slice(2), post = async (p, b) => (await fetch(host + p, { method: 'POST', headers: admin, body: JSON.stringify(b) })).json();
const args = tool == 'press' ? { keys: rest.join(' ') } : tool == 'wait' ? { seconds: +rest[0] } : { picture: rest[0] == 'pic' };
if (tool == 'eval') console.log(JSON.stringify((await post('/eval', { name, js: rest.join(' ') })).r, null, 1));
else if (tool == 'patch') console.log(name, JSON.stringify(await post('/eval', { name, js: fs.readFileSync(path.join(HERE, 'inpage.js'), 'utf8') + '; window.__H.status().alive' })));
else if (tool == 'status') console.log(await (await fetch(host + '/status', { headers: admin })).text());
else if (tool == 'reopen') console.log(JSON.stringify(await post('/reopen', { name })));
else if (tool == 'sitting') console.log(JSON.stringify(await post('/sitting', { name, n: 0, limit: +rest[0] || 9999 })));
else { const j = await post('/call', { token: token(name), tool, args }); console.log(j.text); if (j.image) { const f = process.env.OUT || path.join(DIR, 'try.png'); fs.writeFileSync(f, Buffer.from(j.image, 'base64')); console.log('[picture: ' + f + ']'); } }
