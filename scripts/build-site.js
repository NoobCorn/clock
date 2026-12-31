// Prepares the files that GitHub Pages publishes, in dist/clock/. Usage: npm run build
//
// Nothing is compiled. There are two changes compared to the source files:
//
// 1. src/ gets a name based on its contents, such as src-1a2b3c4d/. Browsers keep files for
//    several minutes; without this, a visitor could get a mix of old and new files right after an
//    update, and the page would break.
// 2. index.html lists all JavaScript files (modulepreload). Browsers then download them together
//    instead of discovering them one after another, which is slow on a slow connection.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const source = path.join(root, 'src');
const output = path.join(root, 'dist', 'clock');

const files = readdirSync(source, { recursive: true })
  .map((name) => name.replaceAll('\\', '/')) // Windows uses backslashes
  .filter((name) => /\.(js|css)$/.test(name))
  .sort();

const hash = createHash('sha256');
for (const name of files) {
  hash.update(name).update(readFileSync(path.join(source, name)));
}
const folder = `src-${hash.digest('hex').slice(0, 8)}`;

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync(source, path.join(output, folder), { recursive: true });

const preloads = files
  .filter((name) => name.endsWith('.js'))
  .map((name) => `    <link rel="modulepreload" href="${folder}/${name}" />\n`)
  .join('');
const html = readFileSync(path.join(root, 'index.html'), 'utf8')
  .replaceAll('="src/', `="${folder}/`)
  .replace('  </head>', `${preloads}  </head>`);
writeFileSync(path.join(output, 'index.html'), html);

console.log(`Built dist/clock/ with ${folder}/`);
