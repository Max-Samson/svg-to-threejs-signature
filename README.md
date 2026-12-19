# SVG to Three.js Signature

[简体中文](README.zh-CN.md) · [Skill](SKILL.md) · [Apache-2.0](LICENSE)

Turn an SVG signature, logo or sketch into a stroke-by-stroke 3D particle animation with Codex or the CLI. Share **one offline HTML file** or export TypeScript paths for your own Three.js scene.

![Blue particles write Miles, then draw an underline and a star](examples/miles.webp)

[Quick start](#quick-start) · [Gallery & prompts](#demos) · [CLI](#cli) · [FAQ](#faq) · [Development](#development)

<a id="quick-start"></a>

## Get started

Use Node.js 20.6+, npm and Git in a macOS, Linux or WSL shell. Run these commands from your project root.

```sh
npx skills add Max-Samson/svg-to-threejs-signature -a codex -p -y
(cd .agents/skills/svg-to-threejs-signature && npm ci --omit=dev)
```

Open Codex in this project and paste this prompt.

> Use `$svg-to-threejs-signature` with the bundled miles.svg. Save a blue particle animation to dist/miles.html in this project. Check stroke order and click-to-replay.

Open `dist/miles.html` in a WebGL 2 browser. Move the pointer to scatter particles and click to replay.

<a id="install"></a>

<details>
<summary>Other installation methods (global, Codex, Git or ZIP)</summary>

Choose one method. See the [Skills CLI](https://github.com/vercel-labs/skills) and [Codex skill locations](https://developers.openai.com/codex/skills/).

**User-wide installation · all projects**

```sh
npx skills add Max-Samson/svg-to-threejs-signature -a codex -g -y
(cd "$HOME/.agents/skills/svg-to-threejs-signature" && npm ci --omit=dev)
```

**Ask Codex to install it**

> Install https://github.com/Max-Samson/svg-to-threejs-signature into .agents/skills/svg-to-threejs-signature in this project. Run npm ci --omit=dev there, inspect examples/miles.svg with --inspect and report the stroke count.

**Clone with Git for all projects or just one**

These commands install for all projects. For a single project, start in its root and change the first line to `dir=".agents/skills"`.

```sh
dir="$HOME/.agents/skills"
mkdir -p "$dir"
git clone https://github.com/Max-Samson/svg-to-threejs-signature.git "$dir/svg-to-threejs-signature"
(cd "$dir/svg-to-threejs-signature" && npm ci --omit=dev)
```

**First installation from a built ZIP**

Run `npm run package` in the source checkout to build the skill ZIP or substitute the path to an existing skill archive. GitHub’s Download ZIP contains the source tree. Extract it before building.

```sh
unzip -n dist/svg-to-threejs-signature.zip -d "$HOME/.agents/skills"
(cd "$HOME/.agents/skills/svg-to-threejs-signature" && npm ci --omit=dev)
```

</details>

<a id="prompts"></a>
<a id="demos"></a>

## Gallery and prompts

| [Merry Christmas](examples/merry-christmas.svg) | [Orbital Jelly](examples/orbital-jelly.svg) |
| --- | --- |
| ![Merry Christmas](examples/merry-christmas.png) | ![Orbital Jelly](examples/orbital-jelly.png) |
| `dist/merry-christmas.html` | `dist/orbital-jelly.html` |
| `--theme holiday --particles 2600` | `--theme aurora --particles 2400` |

Run `npm run demos` in the installed skill or source directory and open the two paths printed in the terminal. If either file exists, both new pages go into a fresh `dist/demos-*` subdirectory.

Paste a prompt into Codex. For existing artwork, attach the SVG or give its path.

> Use `$svg-to-threejs-signature` to hand-letter Merry Christmas on two lines. Draw the lettering before the stars. Use holiday with 2,600 particles and deliver editable SVG and offline HTML.

> Use `$svg-to-threejs-signature` to draw a jellyfish wearing a planetary ring. Trace the bell, tentacles and orbit in order. Use aurora and check that the tentacles fit in portrait mode.

> Use `$svg-to-threejs-signature` to check the strokes in signature.svg. Keep the aspect ratio and generate dist/signature.html with 3,000 blue particles. Preserve the original.

> Use `$svg-to-threejs-signature` to export logo.svg to src/logo.ts. Draw each stroke separately in the existing Three.js scene and preserve the page layout and interactions.

<a id="cli"></a>

## Command line

Work in the installed skill directory, or start from source.

```sh
git clone https://github.com/Max-Samson/svg-to-threejs-signature.git
cd svg-to-threejs-signature
npm ci
```

Inspect [miles.svg](examples/miles.svg) first. Expect six strokes, then choose HTML or TypeScript.

```sh
npm run generate -- examples/miles.svg --inspect
npm run generate -- examples/miles.svg --theme blue -o dist/miles.html
npm run generate -- examples/miles.svg -o dist/miles.ts
```

Import `SIGNATURE_PATHS` from the TS module. Each stroke is an array of centered, uniformly scaled `{ x, y, z }` points with Y pointing up.

<details>
<summary>CLI options and stroke adjustments</summary>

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

```sh
npm run generate -- "my signature.svg" --ribbon --reverse 0,2 --particles 1800 -o dist/ink.html
```

</details>

**SVG preparation** · Arrange paths in writing order. Each subpath counts as one stroke. Lines, polylines, polygons, circles, ellipses, rectangles and group transforms also work. Convert text and images to paths and expand `<use>`. Fills, masks and filters are ignored. Leave `--ribbon` off for ordinary outlines.

## Update and uninstall

Keep custom SVGs and generated files outside the skill directory. After updating, rerun `npm ci --omit=dev` in the installed directory.

| Method | Update | Uninstall |
| --- | --- | --- |
| Skills CLI | `npx skills update svg-to-threejs-signature` | `npx skills remove svg-to-threejs-signature -a codex` |
| Git | In the clone, run `git pull --ff-only` | Move the clone outside the skills directory |
| ZIP | Move the old directory aside and extract a fresh archive | Move the extracted directory outside the skills directory |

Run project-level Skills CLI commands from the project root. Add `-g` to update or remove a global installation.

<a id="faq"></a>

## FAQ

- **Skill missing?** Check `.agents/skills/svg-to-threejs-signature/SKILL.md` under the project or home directory. Restart Codex in the right project.
- **Missing strokes?** Check `--inspect` warnings. Hidden layers are skipped. Inline visibility attributes if the SVG relies on CSS.
- **Static drawing?** Reduced motion shows the finished drawing. For a WebGL 2 warning, check browser hardware acceleration.
- **Output already exists?** Choose a new filename with `-o` to keep the original.

<a id="development"></a>

## Development

After `npm ci` in the source checkout, run `npm run verify` with Chrome and Python 3.9+ installed. It runs the [CLI tests](test/), [browser tests](scripts/check-browser.mjs) and [packaging checks](scripts/package.py).

Run `npm run package` separately to rebuild the skill archive `dist/svg-to-threejs-signature.zip` and offline gallery `dist/offline-demos.zip`.

## License

[Apache-2.0](LICENSE) · [Attribution](NOTICE). The generated HTML includes the Three.js MIT license.
