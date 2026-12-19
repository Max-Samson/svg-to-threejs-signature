# SVG to Three.js Signature

[English](README.md) · [简体中文](README.zh-CN.md) · [Skill](SKILL.md) · [Apache-2.0](LICENSE)

Turn an SVG signature, logo or sketch into a stroke-by-stroke 3D particle animation with Codex or the CLI. Share **one offline HTML file** or export TypeScript paths for your own Three.js scene.

![Blue particles write Nova, then draw an underline and a star](examples/nova.webp)

[Quick start](#quick-start) · [Installation](#install) · [Prompts](#prompts) · [Gallery](#demos) · [CLI](#cli) · [FAQ](#faq) · [Development](#development)

<a id="quick-start"></a>

## Get started

Use Node.js 20.6+, npm and Git in a macOS, Linux or WSL shell. From your project root, install the skill with the [Skills CLI](https://github.com/vercel-labs/skills), then install its runtime dependencies.

```sh
npx skills add Max-Samson/svg-to-threejs-signature -a codex -p -y
(cd .agents/skills/svg-to-threejs-signature && npm ci --omit=dev)
```

Open Codex in this project and paste this prompt.

> Use `$svg-to-threejs-signature` with the bundled nova.svg. Save a blue particle animation to dist/nova.html in this project. Check stroke order and click-to-replay.

Open `dist/nova.html` in a WebGL 2 browser. Move the pointer to scatter particles and click to replay. The preview above loops. The HTML plays once by default.

<details>
<summary>Verify installation and generate both demos without Codex</summary>

```sh
skill=".agents/skills/svg-to-threejs-signature"
node "$skill/scripts/generate.mjs" "$skill/examples/nova.svg" --inspect
node "$skill/scripts/demos.mjs" ./particle-demos
```

Expect `"strokeCount": 5` followed by two HTML paths. For a user-wide installation, set `skill` to `"$HOME/.agents/skills/svg-to-threejs-signature"`.

</details>

<a id="install"></a>

## Other installation options

Choose one method. If you finished the quick start, skip to [prompts](#prompts). See [Codex skill locations](https://developers.openai.com/codex/skills/).

<details>
<summary>User-wide installation · all projects</summary>

```sh
npx skills add Max-Samson/svg-to-threejs-signature -a codex -g -y
(cd "$HOME/.agents/skills/svg-to-threejs-signature" && npm ci --omit=dev)
```

</details>

<details>
<summary>Ask Codex to install it</summary>

> Install https://github.com/Max-Samson/svg-to-threejs-signature into .agents/skills/svg-to-threejs-signature in this project. Run npm ci --omit=dev there, inspect examples/nova.svg with --inspect and report the stroke count.

</details>

<details>
<summary>Clone with Git for all projects or just one</summary>

These commands install for all projects. For a single project, start in its root and change the first line to `dir=".agents/skills"`.

```sh
dir="$HOME/.agents/skills"
mkdir -p "$dir"
git clone https://github.com/Max-Samson/svg-to-threejs-signature.git "$dir/svg-to-threejs-signature"
(cd "$dir/svg-to-threejs-signature" && npm ci --omit=dev)
```

</details>

<details>
<summary>First installation from a built ZIP</summary>

Run `npm run package` in the source checkout to build the skill ZIP or substitute the path to an existing skill archive. GitHub’s Download ZIP contains the source tree. Extract it before building.

```sh
unzip -n dist/svg-to-threejs-signature.zip -d "$HOME/.agents/skills"
(cd "$HOME/.agents/skills/svg-to-threejs-signature" && npm ci --omit=dev)
```

</details>

<a id="prompts"></a>

## Prompts to try

Attach an SVG or give its path for existing artwork. For a text brief, Codex can draw an SVG first and then run the generator.

**Hand-lettered card**

> Use `$svg-to-threejs-signature` to hand-letter Merry Christmas on two lines. Draw the lettering before the stars. Use holiday with 2,600 particles and deliver editable SVG and offline HTML.

**Original illustration**

> Use `$svg-to-threejs-signature` to draw a jellyfish wearing a planetary ring. Trace the bell, tentacles and orbit in order. Use aurora and check that the tentacles fit in portrait mode.

**Personal signature**

> Use `$svg-to-threejs-signature` to check the strokes in signature.svg. Keep the aspect ratio and generate dist/signature.html with 3,000 blue particles. Preserve the original.

**Website integration**

> Use `$svg-to-threejs-signature` to export logo.svg to src/logo.ts. Draw each stroke separately in the existing Three.js scene and preserve the page layout and interactions.

<a id="demos"></a>

## Two offline demos

From the source or installed skill directory, run `npm run demos` and open either HTML file. If either file already exists, both new pages go into a fresh `dist/demos-*` directory. Use the paths printed in the terminal.

| [Merry Christmas](examples/merry-christmas.svg) | [Orbital Jelly](examples/orbital-jelly.svg) |
| --- | --- |
| ![Merry Christmas](examples/merry-christmas.png) | ![Orbital Jelly](examples/orbital-jelly.png) |
| `dist/merry-christmas.html` | `dist/orbital-jelly.html` |
| `--theme holiday --particles 2600` | `--theme aurora --particles 2400` |

<a id="cli"></a>

## Command line

Run these commands from the source checkout. Clone and install once, or run the generator from an existing skill installation.

```sh
git clone https://github.com/Max-Samson/svg-to-threejs-signature.git
cd svg-to-threejs-signature
npm ci
```

```sh
npm run generate -- examples/nova.svg --inspect
npm run generate -- examples/nova.svg --theme blue -o dist/nova.html
npm run generate -- examples/merry-christmas.svg --theme holiday --particles 2600 -o dist/card.html
npm run generate -- examples/orbital-jelly.svg --theme aurora --particles 2400 -o dist/jelly.html
```

### Adjust the drawing

```sh
npm run generate -- "my signature.svg" --ribbon --reverse 0,2 --particles 1800 -o dist/ink.html
```

| Option | Effect |
| --- | --- |
| `-h, --help` | Print usage. |
| `--inspect` | Print JSON stroke indices, endpoints and point counts without writing files. Check stderr for skipped content. |
| `-o, --output` | Write HTML or TypeScript. Defaults to the input basename plus `.html` in the working directory. |
| `--theme` | Choose blue light (`blue`, default), gold with snow (`holiday`) or a cyan and violet star field (`aurora`). HTML only. |
| `--particles` | Total particles for HTML. Defaults to 1,200 or eight per stroke, whichever is larger. |
| `--ribbon` | Approximate a centerline for closed pen outlines that travel down one edge and back along the other. |
| `-r, --reverse` | Reverse specific strokes by zero-based index. Each drawable subpath counts separately. |
| `-e, --epsilon` | Set simplification tolerance in SVG units. The default is the longest drawing dimension divided by 1,500. Use `0` to disable simplification. |

### Prepare an SVG

Stroke order follows the SVG document. Lines connect consecutive particles within each stroke. Paths, lines, polylines, polygons, circles, ellipses, rectangles and group transforms are supported. Convert text and raster art to paths and expand `<use>` references first. Fills, masks and filters are ignored. Leave `--ribbon` off for ordinary outlines and closed logos.

### Export coordinates

```sh
npm run generate -- examples/nova.svg -o dist/nova.ts
```

Import `SIGNATURE_PATHS` from the generated module. Each stroke is an array of `{ x, y, z }` control points. The drawing is centered and scaled uniformly with Y pointing up. Z adds a shallow curve and tilt. Particle count only affects HTML output.

## Update and uninstall

Keep custom SVGs and generated files outside the skill directory. After updating, rerun `npm ci --omit=dev` in the installed directory.

| Method | Update | Uninstall |
| --- | --- | --- |
| Skills CLI | `npx skills update svg-to-threejs-signature` | `npx skills remove svg-to-threejs-signature -a codex` |
| Git | In the clone, run `git pull --ff-only` | Move the clone outside the skills directory |
| ZIP | Move the old directory aside and extract a fresh archive | Move the extracted directory outside the skills directory |

Run project-level Skills CLI commands from the project root. Add `-g` to update or remove a global installation.

<a id="faq"></a>

## Frequently asked questions

**Why is the skill missing in Codex?**

Check for `svg-to-threejs-signature/SKILL.md` directly under the project or user `.agents/skills/` directory. Open the correct project for a local installation. Restart Codex if the list has not refreshed.

**Why are letters or layers missing?**

Run `--inspect` and check warnings. Convert text and images to paths and expand references. Explicitly hidden geometry is skipped. Inline visibility attributes because stylesheets are not evaluated.

**Why do I see a still image or a WebGL message?**

Reduced motion displays the finished drawing immediately. For a WebGL 2 warning, check hardware acceleration or use another WebGL 2 browser.

**What does Output already exists mean?**

The generator protects existing files. Choose a new name with `-o dist/signature-v2.html`. The demo command automatically uses a new subdirectory when needed.

<a id="development"></a>

## Development and verification

| Source | Purpose |
| --- | --- |
| [SKILL.md](SKILL.md) · [agents/](agents/) | Skill instructions and interface metadata |
| [scripts/](scripts/) | SVG parsing, Three.js rendering, demo generation, browser tests and packaging |
| [examples/](examples/) | Editable SVGs and previews |
| [test/](test/) | CLI and path export tests |

```sh
npm ci
npm run verify
```

Full verification requires Chrome and Python 3.9+. It runs `npm test`, `npm run test:browser` and `npm run package` in order. Packaging extracts the skill into a temporary directory, installs production dependencies, checks file references and generates TypeScript and both demos in a separate project. Dependency installation needs network access or an npm cache.

- `dist/svg-to-threejs-signature.zip` contains the skill, runtime scripts, package manifests, licenses and example SVGs.
- `dist/offline-demos.zip` contains both HTML pages, editable SVGs and licenses. Viewing the demos requires no Node.js installation.
- Packaging replaces these two ZIPs. The generator still protects existing user files.

## License

[Apache-2.0](LICENSE) · [Attribution](NOTICE). The generated HTML includes the Three.js MIT license.
