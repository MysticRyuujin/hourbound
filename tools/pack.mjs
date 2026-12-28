// Builds the game, checks the contest limits and writes dist/hourbound.zip.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
const dist = new URL('../dist/', import.meta.url).pathname;
execFileSync('node', [new URL('build.mjs', import.meta.url).pathname], { stdio: 'inherit' });
const html = readFileSync(dist + 'index.html'), s = html.toString();
if (html.length > 1048576) throw Error(`${html.length} bytes is over 1 MiB`);
const urls = s.match(/(?:https?:)?\/\/[a-z0-9-]+\.[a-z]{2,}[^\s"'`)]*/gi) || [];
if (urls.length) throw Error('external URL: ' + urls.slice(0, 3));
rmSync(dist + 'hourbound.zip', { force: true });
execFileSync('zip', ['-9', '-X', '-j', dist + 'hourbound.zip', dist + 'index.html'], { stdio: 'inherit' });
