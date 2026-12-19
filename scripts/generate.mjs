import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { SvgParser } from './svg-document.mjs';
import { build } from 'esbuild';
import simplify from 'simplify-js';
import { Box2, Vector2, Vector3 } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

// Linearly interpolate along cumulative arc length, including both endpoints.
function resample(points, count) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + points[i].distanceTo(points[i - 1]));
  }
  let j = 1;
  return Array.from({ length: count }, (_, i) => {
    const d = (lengths.at(-1) * i) / (count - 1);
    while (j < lengths.length - 1 && lengths[j] < d) j++;
    const t = (d - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1);
    return points[j - 1].clone().lerp(points[j], t);
  });
}

function extract(svg, options) {
  globalThis.DOMParser = SvgParser;
  const { paths } = new SVGLoader().parse(svg);
  const strokes = paths
    .flatMap((path) => path.subPaths)
    .map((path) => {
      const points = path.getPoints(24);
      if (
        options.ribbon &&
        points.length > 2 &&
        (path.autoClose || points[0].equals(points.at(-1)))
      ) {
        // A ribbon starts at one tip and returns along its opposite edge.
        const n = Math.max(64, path.curves.length);
        const ring = resample(points, 2 * n + 1);
        return ring.slice(0, n + 1).map((p, i) => p.lerp(ring[2 * n - i], 0.5));
      }
      return points;
    })
    .filter((points) => points.length > 1);
  if (!strokes.length) throw Error('No drawable geometry. Convert text or images to paths first.');
  if (options.reverse !== undefined) {
    for (const id of new Set(options.reverse.split(','))) {
      if (!/^\d+$/.test(id) || !strokes[Number(id)]) throw Error(`Invalid stroke index ${id}`);
      strokes[Number(id)].reverse();
    }
  }

  const box = new Box2().setFromPoints(strokes.flat());
  const center = box.getCenter(new Vector2());
  const size = box.getSize(new Vector2());
  const span = Math.max(size.x, size.y);
  if (!Number.isFinite(span) || !span) throw Error('Invalid coordinates or zero-length path.');
  const tolerance = Number(options.epsilon ?? span / 1500);
  if (!(tolerance >= 0 && Number.isFinite(tolerance)))
    throw Error('Expected a nonnegative epsilon.');
  return strokes.map((stroke, index) => {
    const simplified = tolerance ? simplify(stroke, tolerance, true) : stroke;
    const points =
      simplified.length === 2 && simplified[0].equals(simplified[1]) ? stroke : simplified;
    let length = 0;
    const distances = points.map((p, i) => {
      if (i) length += p.distanceTo(points[i - 1]);
      return length;
    });
    if (!Number.isFinite(length) || !length)
      throw Error(`Stroke ${index} has no length. Check its geometry or reduce epsilon.`);
    const positions = points.map((p, i) => {
      const x = (2 * (p.x - center.x)) / span;
      const y = (2 * (center.y - p.y)) / span;
      const z = (index % 2 ? -0.15 : 0.22) * Math.sin((Math.PI * distances[i]) / length) + x * 0.15;
      return new Vector3(x, y, z);
    });
    return { positions, length };
  });
}

function checkCount(strokes, count) {
  const remaining = count - strokes.length * 2;
  if (!Number.isSafeInteger(count) || remaining < 0 || count > 100000) {
    throw Error(`Use an integer particle count between ${strokes.length * 2} and 100000.`);
  }
  return remaining;
}

async function html(strokes, count, theme) {
  const remaining = checkCount(strokes, count);
  const total = strokes.reduce((sum, s) => sum + s.length, 0);
  let distance = 0;
  let assigned = 0;
  const particles = strokes.map(({ positions, length }) => {
    distance += length;
    const end = Math.round((remaining * distance) / total);
    const samples = resample(positions, 2 + end - assigned);
    assigned = end;
    return samples.map((p) => p.toArray().map((v) => +v.toFixed(6)));
  });
  const bundle = await build({
    stdin: {
      resolveDir: fileURLToPath(new URL('.', import.meta.url)),
      contents: `import render from './render-particles.js'; render(${JSON.stringify(particles)}, ${JSON.stringify(theme)});`,
    },
    bundle: true,
    minify: true,
    write: false,
  });
  const license = readFileSync(new URL('../LICENSE', import.meta.resolve('three')), 'utf8');
  return `<!doctype html>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Particle signature</title>
<style>body{margin:0;background:#060b14;color:white}canvas{display:block;touch-action:none}</style>
<body><!-- ${license} -->
<script>${bundle.outputFiles[0].text.replaceAll(/<\/script/gi, '<\\/script')}</script></body>`;
}

const usage = `node scripts/generate.mjs input.svg [--inspect | -o demo.html | -o paths.ts]
  --inspect             Print JSON stroke indices and normalized endpoints without writing
  --ribbon              Trace centerlines of closed pen outlines
  -r, --reverse 0,2     Reverse zero-based stroke indices
  -e, --epsilon 0       Disable simplification or specify tolerance in SVG units
  --particles 1200      Set the HTML particle count
  --theme blue          Choose blue, holiday or aurora`;

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      inspect: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      output: { type: 'string', short: 'o' },
      particles: { type: 'string' },
      theme: { type: 'string', default: 'blue' },
      ribbon: { type: 'boolean' },
      reverse: { type: 'string', short: 'r' },
      epsilon: { type: 'string', short: 'e' },
    },
  });
  if (values.help) return console.log(usage);
  if (positionals.length !== 1) throw Error(usage);
  if (values.inspect && values.output !== undefined) throw Error('Use --inspect without -o.');
  if (!['blue', 'holiday', 'aurora'].includes(values.theme))
    throw Error('Use --theme blue, holiday or aurora.');
  const [input] = positionals;
  const output = values.output ?? `${basename(input, extname(input))}.html`;
  const strokes = extract(readFileSync(input, 'utf8'), values);
  const count = Number(values.particles ?? Math.max(1200, strokes.length * 8));
  if (values.inspect) {
    if (values.particles !== undefined) checkCount(strokes, count);
    const report = strokes.map(({ positions }, index) => ({
      index, points: positions.length, start: positions[0], end: positions.at(-1),
    }));
    console.log(JSON.stringify({ strokeCount: strokes.length, strokes: report }, null, 2));
    return;
  }
  let content;
  if (output.endsWith('.ts')) {
    content = `export const SIGNATURE_PATHS = ${JSON.stringify(
      strokes.map((s) => s.positions),
      (_, v) => (typeof v === 'number' ? +v.toFixed(6) : v),
      2,
    )};\n`;
  } else if (output.endsWith('.html')) {
    content = await html(strokes, count, values.theme);
  } else throw Error('Use an .html or .ts output file.');
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, content, { flag: 'wx' });
  console.log(`${strokes.length} strokes → ${output}`);
}

main().catch((error) => {
  console.error(
    error.code === 'EEXIST'
      ? 'Output already exists. Choose another filename with -o.'
      : error.message,
  );
  process.exitCode = 1;
});
