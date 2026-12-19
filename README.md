# SVG to Three.js Signature

[简体中文](README.zh-CN.md)

Turn an SVG into a handwritten trail of glowing 3D particles. Run the generator from the command line or use it as an agent skill. The result is a **single offline HTML file** with Three.js and the particle coordinates embedded.

![The word Nova appears stroke by stroke in blue particles, followed by an underline and a star.](examples/nova.webp)

## Try the example

Use Node.js 20.6 or later and a browser with WebGL 2. From the repository root, run

```sh
npm ci
npm run generate -- examples/nova.svg -o dist/nova.html
```

Open `dist/nova.html` directly. Move the pointer through the lettering to scatter particles and click to replay. With reduced motion enabled, the page shows the finished drawing. The preview above loops for demonstration.

Replace [nova.svg](examples/nova.svg) with your own file. The generator creates missing directories and refuses to overwrite an existing file.

## Two offline demos

After installation, run `npm run demos` and open either HTML file. If either file already exists, both new pages go into a fresh `dist/demos-*` directory. Use the paths printed in the terminal.

| [Merry Christmas](examples/merry-christmas.svg) | [Orbital Jelly](examples/orbital-jelly.svg) |
| --- | --- |
| ![Merry Christmas](examples/merry-christmas.png) | ![Orbital Jelly](examples/orbital-jelly.png) |
| `dist/merry-christmas.html` | `dist/orbital-jelly.html` |
| `--theme holiday --particles 2600` | `--theme aurora --particles 2400` |

Run `npm test` for CLI and TypeScript checks. With Chrome installed, run `npm run test:browser` to rebuild all three examples in a temporary directory and check offline rendering, portrait resizing, reduced motion and replay.

## Use as a skill

Run `npm run package` from source with Python 3.9+ and npm, or use the provided ZIP. For a fresh installation, run the following commands.

```sh
unzip -n dist/svg-to-threejs-signature.zip -d "$HOME/.agents/skills"
cd "$HOME/.agents/skills/svg-to-threejs-signature"
npm ci --omit=dev
node scripts/generate.mjs examples/nova.svg --inspect
```

Start a new Codex session and try the following request.

> Use $svg-to-threejs-signature to animate my sketch.svg and save the standalone page as dist/sketch.html.

## Adjust the drawing

```sh
npm run generate -- "my signature.svg" --ribbon --reverse 0,2 --particles 1800 -o dist/ink.html
```

| Option | Effect |
| --- | --- |
| `--inspect` | Print JSON stroke indices, endpoints and point counts without writing files. Check stderr for skipped content. |
| `-o, --output` | Write HTML or TypeScript. Defaults to the input basename plus `.html` in the working directory. |
| `--theme` | Choose blue light (`blue`, default), gold with snow (`holiday`) or a cyan and violet star field (`aurora`). HTML only. |
| `--particles` | Total particles for HTML. Defaults to 1,200 or eight per stroke, whichever is larger. |
| `--ribbon` | Approximate a centerline for closed pen outlines that travel down one edge and back along the other. |
| `-r, --reverse` | Reverse specific strokes by zero-based index. Each drawable subpath counts separately. |
| `-e, --epsilon` | Set simplification tolerance in SVG units. The default is the longest drawing dimension divided by 1,500. Use `0` to disable simplification. |

Stroke order follows the SVG document. Lines connect consecutive particles within each stroke. Paths, lines, polylines, polygons, circles, ellipses, rectangles and group transforms are supported. Convert text and raster art to paths and expand `<use>` references first. Fills, masks and filters are ignored. Leave `--ribbon` off for ordinary outlines and closed logos.

## Export coordinates

```sh
npm run generate -- examples/nova.svg -o dist/nova.ts
```

Import `SIGNATURE_PATHS` from the generated module. Each stroke is an array of `{ x, y, z }` control points. The drawing is centered and scaled uniformly with Y pointing up. Z adds a shallow curve and tilt. Particle count only affects HTML output.

## Verify and package

Run `npm ci` and `npm run verify` from source with Chrome and Python 3.9+ installed. The command runs the CLI tests, browser checks and packaging smoke test. Packaging extracts the skill into a temporary directory, installs production dependencies, checks file references and generates TypeScript and both demos in a separate project. Dependency installation needs network access or an npm cache.

- `dist/svg-to-threejs-signature.zip` contains the skill, runtime scripts, package manifests, licenses and example SVGs.
- `dist/offline-demos.zip` contains both HTML pages, editable SVGs and licenses. Viewing the demos requires no Node.js installation.
- Packaging replaces these two ZIPs. The generator still protects existing user files.

## License

[Apache-2.0](LICENSE) · [Attribution](NOTICE). The generated HTML includes the Three.js MIT license.
