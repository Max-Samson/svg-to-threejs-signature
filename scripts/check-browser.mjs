import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
const dir = mkdtempSync(join(tmpdir(), 'signature-'));
try {
  for (const [name, theme, count, strokes] of [
    ['miles', 'blue', 1200, 6],
    ['merry-christmas', 'holiday', 2600, 24],
    ['orbital-jelly', 'aurora', 2400, 21],
  ]) {
    const output = join(dir, name + '.html');
    execFileSync(process.execPath, [
      'scripts/generate.mjs', 'examples/' + name + '.svg', '--theme', theme,
      '--particles', String(count), '-o', output,
    ]);
    const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
    // Count the foreground draw calls independently of the optional 300 background stars.
    await page.addInitScript(() => {
      const gl = WebGL2RenderingContext.prototype;
      const { drawArrays, drawElements } = gl;
      gl.drawArrays = function (mode, start, n) {
        if (mode === this.POINTS && n !== 300) window.points = n;
        return drawArrays.apply(this, arguments);
      };
      gl.drawElements = function (mode, n) {
        if (mode === this.LINES) window.indices = n;
        return drawElements.apply(this, arguments);
      };
    });
    await page.goto(pathToFileURL(output).href);
    assert.deepEqual(await page.evaluate(() => [window.points, window.indices]),
      [count, 2 * (count - strokes)]);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => document.querySelector('canvas')?.width === 390);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.mouse.move(195, 422);
    await page.mouse.click(8, 8);
    await page.waitForFunction(n => window.points > 0 && window.points < n / 2, count);
    await page.waitForFunction(n => window.indices === n, 2 * (count - strokes));
    assert.equal(await page.evaluate(() => window.points), count);
    assert.deepEqual(errors, []);
    await page.close();
    console.log(name, 'offline rendering and replay passed');
  }
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
