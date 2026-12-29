// Build: embeds the art, bundles and minifies the code into one HTML file.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root = new URL('..', import.meta.url).pathname, art = {}, cache = root + 'node_modules/.cache/webp/'; mkdirSync(cache, { recursive: true });
// Lossless WebP is about 10% smaller than the best PNG. The cache keeps later builds fast.
const webp = f => {
  const png = readFileSync(f), out = cache + createHash('sha1').update(png).digest('hex') + '.webp';
  if (!existsSync(out)) { writeFileSync(out + '.tmp', execFileSync('magick', [f, '-quality', '100', '-define', 'webp:lossless=true', '-define', 'webp:method=6', '-define', 'webp:exact=true', 'webp:-'], { maxBuffer: 1 << 24 })); renameSync(out + '.tmp', out); }
  return readFileSync(out).toString('base64');
};
const add = (dir, pre) => { for (const f of readdirSync(root + dir).filter(f => f.endsWith('.png')).sort()) art[pre + f.slice(0, -4)] = webp(root + dir + '/' + f); };
add('art/out/monsters', 'm_'); add('art/out/backdrops', 'b_'); add('art/out/world', ''); add('art/out/scenes', 's_');
writeFileSync(root + 'src/art.gen.js', 'export const ART = ' + JSON.stringify(art) + ';\n');
mkdirSync(root + 'dist', { recursive: true });
const dev = process.argv.includes('--dev');
const js = execFileSync('bun', ['build', root + 'src/main.js', '--target=browser', '--format=iife', ...(dev ? [] : ['--minify'])], { maxBuffer: 1 << 26 }).toString().trim().replace(/<\/script/g, '<\\/script');
// The title screen shows this code, so that a play report can name its build.
const html = readFileSync(root + 'src/index.html', 'utf8').replace('/*JS*/', () => js.replace('__BUILD__', createHash('sha1').update(js).digest('hex').slice(0, 5)));
writeFileSync(root + 'dist/index.html', html);
const n = Buffer.byteLength(html), a = Object.values(art).reduce((s, v) => s + v.length, 0);
console.log(`dist/index.html ${n} bytes (${(n / 10485.76).toFixed(1)}% of 1 MiB): art ${a}, code ${n - a}`);
if (n > 1048576) { console.error('OVER BUDGET'); process.exit(1); }
if (/https?:\/\/(?!www\.w3\.org)/.test(html)) console.warn('warning: a URL is present in the output');
