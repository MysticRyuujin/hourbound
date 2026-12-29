import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHmac, randomBytes } from 'node:crypto';

export const REPO = fileURLToPath(new URL('../..', import.meta.url)), HERE = path.join(REPO, 'test/blind');
// Logs, notes and saves hold the whole story, and a player must find no source near its folder. All of it stays outside the repository.
export const DIR = path.resolve(process.env.PLAYERS_DIR || path.join(REPO, '../hourbound-players'));
export const PORT = +process.env.PORT || 8730, HOST = `http://127.0.0.1:${PORT}`;
export const roster = () => JSON.parse(fs.readFileSync(path.join(HERE, 'players.json'), 'utf8'));
export const lines = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const file = path.join(DIR, 'admin.token');
if (!fs.existsSync(file)) { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(file, randomBytes(16).toString('hex'), { mode: 0o600 }); }
export const ADMIN = fs.readFileSync(file, 'utf8').trim(), admin = { 'x-admin': ADMIN, 'content-type': 'application/json' };
export const token = name => createHmac('sha256', ADMIN).update(name).digest('hex').slice(0, 24);
