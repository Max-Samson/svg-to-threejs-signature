import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const demos = [
  ['merry-christmas', 'holiday', 2600],
  ['orbital-jelly', 'aurora', 2400],
];
const root = fileURLToPath(new URL('../', import.meta.url));
let dir = resolve(process.argv[2] ?? 'dist');
mkdirSync(dir, { recursive: true });
if (demos.some(([name]) => existsSync(join(dir, name + '.html')))) {
  dir = mkdtempSync(join(dir, 'demos-'));
}
for (const [name, theme, particles] of demos) {
  execFileSync(process.execPath, [
    'scripts/generate.mjs', 'examples/' + name + '.svg', '--theme', theme,
    '--particles', String(particles), '-o', join(dir, name + '.html'),
  ], { cwd: root, stdio: 'inherit' });
}
