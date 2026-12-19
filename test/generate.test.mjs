import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { transformSync } from 'esbuild';

const cli = fileURLToPath(new URL('../scripts/generate.mjs', import.meta.url));
function fixture(t, body) {
  const cwd = mkdtempSync(join(tmpdir(), 'signature test '));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  writeFileSync(join(cwd, 'my art.svg'), `<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`);
  function run(...args) {
    return spawnSync(process.execPath, [cli, 'my art.svg', ...args], { cwd, encoding: 'utf8' });
  }
  function generate(output, ...args) {
    const result = run(...args, ...(output ? ['-o', output] : []));
    assert.equal(result.status, 0, result.stderr);
    return readFileSync(join(cwd, output || 'my art.html'), 'utf8');
  }
  function paths(output, ...args) {
    const code = transformSync(generate(output, ...args), { loader: 'ts', format: 'cjs' }).code;
    const context = { module: {} };
    runInNewContext(code, context);
    return structuredClone(context.module.exports.SIGNATURE_PATHS);
  }
  return { cwd, run, generate, paths };
}

test('TS keeps pen lifts, transforms, direction, aspect ratio and Y orientation', t => {
  const { paths } = fixture(t, '<g transform="scale(2 1)"><path d="M0 0 L10 0 M5 5 L5 10"/></g>');
  const strokes = paths('nested/art.ts', '-r', '1');
  assert.deepEqual(strokes.map(s => s.map(p => [p.x,p.y])), [
    [[-1,0.5],[1,0.5]], [[0,-0.5],[0,0]],
  ]);
  assert.ok(strokes.flat().every(p => Number.isFinite(p.z)));
});

test('ribbon follows the center between opposite edges', t => {
  const { paths } = fixture(t, '<path d="M0 0 L10 2 L20 0 L10 -2 Z"/>');
  assert.ok(paths('outline.ts')[0].some(p => p.y !== 0));
  const line = paths('line.ts', '--ribbon', '-e', '0')[0];
  assert.ok(line.every(p => p.y === 0));
  assert.equal(line[0].x, -1);
  assert.equal(line.at(-1).x, 1);
});

test('offline bundle, default filename and overwrite protection', t => {
  const { cwd, run, generate } = fixture(t, '<circle r="10"/>');
  const page = generate(undefined, '--theme', 'holiday');
  assert.match(page, /MIT License/i);
  assert.doesNotMatch(page, /<script[^>]+src=/i);
  assert.equal(run().status, 1);
  assert.equal(readFileSync(join(cwd, 'my art.html'), 'utf8'), page);
});

test('invalid input leaves no output', t => {
  for (const [body, args, message] of [
    ['<text>hello</text>', [], /No drawable/],
    ['<use href="#shape"/>', [], /Expand/],
    ['<circle r="10"/>', ['--particles', '1'], /particle count/],
    ['<circle r="10"/>', ['--theme', 'unknown'], /theme/],
    ['<circle r="10"/>', ['-r', '1'], /stroke index/],
    ['<circle r="10"/>', ['-e', 'NaN'], /epsilon/],
  ]) {
    const { cwd, run } = fixture(t, body);
    const result = run(...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, message);
    assert.ok(!existsSync(join(cwd, 'my art.html')));
  }
});

test('inspect matches export, skips hidden layers and reports omitted text', t => {
  const { cwd, run, paths } = fixture(t, `
    <!-- <use href="#not-a-real-reference"/> -->
    <defs><use href="#unused"/></defs>
    <g style="display: none"><circle r="22"/></g>
    <g opacity="0"><line x2="200"/></g>
    <g visibility="hidden"><circle r="100"/><path visibility="visible" d="M0 0H10"/></g>
    <text>Title</text><path d="M0 1H5"/>
  `);
  const result = run('--inspect', '-r', '0');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stderr, /Skipped <text>/);
  assert.ok(!existsSync(join(cwd, 'my art.html')));
  const report = JSON.parse(result.stdout);
  assert.equal(report.strokeCount, 2);
  const output = paths('check.ts', '-r', '0');
  assert.deepEqual(report.strokes[0].start, output[0][0]);
  assert.equal(report.strokes[0].start.x, 1);
  assert.equal(report.strokes[0].end.x, -1);
  assert.equal(run('--inspect', '-o', 'bad.html').status, 1);
  assert.ok(!existsSync(join(cwd, 'bad.html')));
});

test('rebuilding demos preserves existing work and produces a complete new pair', t => {
  const { cwd } = fixture(t, '');
  const original = join(cwd, 'orbital-jelly.html');
  writeFileSync(original, 'keep me');
  const result = spawnSync(process.execPath, [join(cli, '../demos.mjs'), cwd], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(original, 'utf8'), 'keep me');
  const dirs = readdirSync(cwd).filter(name => name.startsWith('demos-'));
  assert.equal(dirs.length, 1);
  assert.deepEqual(readdirSync(join(cwd, dirs[0])).sort(), ['merry-christmas.html', 'orbital-jelly.html']);
});
