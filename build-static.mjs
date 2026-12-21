import { cp, mkdir, readdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const out = 'public';
await mkdir(out, { recursive: true });
const staticExtensions = /\.(?:html|css|js|png|jpe?g|webp|gif|svg|ico|pdf|docx|xlsx|pptx|woff2?|mp3|mp4|wav|webm|zip)$/i;
const excluded = new Set(['server.js', 'build-static.mjs', 'package.json']);
async function copyAssets(dir = '.') {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ['public', 'node_modules'].includes(entry.name)) continue;
    const src = join(dir, entry.name);
    if (entry.isDirectory()) {
      // Existing public asset folder plus conventional future lesson asset folders.
      if (dir !== '.' || ['google-login', 'assets', 'images', 'media', 'downloads', 'lessons'].includes(entry.name)) {
        await copyAssets(src);
      }
    } else if (entry.isFile() && staticExtensions.test(entry.name) && !excluded.has(entry.name)) {
      const dst = join(out, src);
      await mkdir(dirname(dst), { recursive: true });
      await cp(src, dst);
    }
  }
}
await copyAssets();
if (!(await stat(join(out, 'index.html'))).isFile()) throw new Error('Missing index.html');
console.log('Static classroom files copied into public.');
