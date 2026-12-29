import readline from 'node:readline';
const HOST = process.env.GAME_HOST, TOKEN = process.env.GAME_TOKEN;
const str = { type: 'string' }, tools = [
  { name: 'press', description: 'Press buttons of the game, in order. Buttons: up, down, left, right, a (confirm, talk, examine), b (cancel, back), menu. Give them with spaces between them. Repeat a button with *, for example "up*4 left*2 a". On the field, each direction press is one step. The presses stop early when something happens. The answer shows the text that came and went, then the screen.', inputSchema: { type: 'object', properties: { keys: { ...str, description: 'For example: "a", "down down a", "right*6 up*2".' } }, required: ['keys'] } },
  { name: 'look', description: 'Read the screen again, with no button press. With picture: true you also get the screen as a picture.', inputSchema: { type: 'object', properties: { picture: { type: 'boolean' } } } },
  { name: 'wait', description: 'Let the game run for some seconds with no button press, for example during a scene that plays by itself.', inputSchema: { type: 'object', properties: { seconds: { type: 'number', description: '1 to 20' } }, required: ['seconds'] } },
];
const send = o => process.stdout.write(JSON.stringify(o) + '\n');
readline.createInterface({ input: process.stdin }).on('line', async line => {
  let m; try { m = JSON.parse(line); } catch { return; }
  const ok = result => send({ jsonrpc: '2.0', id: m.id, result });
  if (m.method == 'initialize') return ok({ protocolVersion: m.params?.protocolVersion || '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'game', version: '1.0.0' } });
  if (m.method == 'tools/list') return ok({ tools });
  if (m.method == 'tools/call') {
    try {
      const r = await fetch(HOST + '/call', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: TOKEN, tool: m.params.name, args: m.params.arguments || {} }) }), j = await r.json();
      return ok({ content: [{ type: 'text', text: j.text || '(no answer)' }, ...(j.image ? [{ type: 'image', data: j.image, mimeType: 'image/png' }] : [])] });
    } catch (e) { return ok({ content: [{ type: 'text', text: 'The game did not answer. Try again in a moment.' }], isError: true }); }
  }
  if (m.id != null) return m.method == 'ping' ? ok({}) : send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Method not found' } });
});
