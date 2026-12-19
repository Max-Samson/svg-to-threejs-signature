# SVG 转 Three.js 粒子签名

[English](README.md) · [Skill](SKILL.md) · [Apache-2.0](LICENSE)

用 Codex 或命令行把 SVG 签名、Logo 和线稿变成逐笔绘制的 3D 粒子动画。分享一个 **离线 HTML** 即可播放，也可以导出 TypeScript 路径接入自己的 Three.js 场景。

![蓝色粒子逐笔写出 Miles，最后画出下划线和星芒](examples/miles.webp)

[快速开始](#quick-start) · [作品与提示词](#demos) · [命令行](#cli) · [常见问题](#faq) · [开发](#development)

<a id="quick-start"></a>

## 快速开始

需要 Node.js 20.6+、npm 和 Git。在项目根目录用 macOS、Linux 或 WSL 终端运行以下命令。

```sh
npx skills add Max-Samson/svg-to-threejs-signature -a codex -p -y
(cd .agents/skills/svg-to-threejs-signature && npm ci --omit=dev)
```

在这个项目里打开 Codex，粘贴下面的请求。

> 使用 `$svg-to-threejs-signature` 将自带的 `miles.svg` 转成蓝色粒子动画，保存到当前项目的 dist/miles.html。检查笔顺和点击重播效果。

用支持 WebGL 2 的浏览器直接打开 `dist/miles.html`。移动指针拨开粒子，点击画布重播。

<a id="install"></a>

<details>
<summary>其他安装方式（全局、Codex、Git 或 ZIP）</summary>

以下方式任选一种，详见 [Skills CLI](https://github.com/vercel-labs/skills) 和 [Codex 技能目录](https://developers.openai.com/codex/skills/)。

**全局安装 · 所有项目可用**

```sh
npx skills add Max-Samson/svg-to-threejs-signature -a codex -g -y
(cd "$HOME/.agents/skills/svg-to-threejs-signature" && npm ci --omit=dev)
```

**让 Codex 安装**

> 请从 https://github.com/Max-Samson/svg-to-threejs-signature 安装这个 Skill 到当前项目的 .agents/skills/svg-to-threejs-signature。进入安装目录运行 npm ci --omit=dev，再用 --inspect 检查 examples/miles.svg，告诉我笔画数。

**用 Git 克隆到全局或当前项目**

以下命令全局安装。仅当前项目使用时，在项目根目录把第一行改为 `dir=".agents/skills"`。

```sh
dir="$HOME/.agents/skills"
mkdir -p "$dir"
git clone https://github.com/Max-Samson/svg-to-threejs-signature.git "$dir/svg-to-threejs-signature"
(cd "$dir/svg-to-threejs-signature" && npm ci --omit=dev)
```

**从构建好的 ZIP 首次安装**

在源码目录运行 `npm run package` 生成专用安装包，或把下面的路径换成已有安装包的路径。GitHub 的 Download ZIP 是源码包，解压后还需构建。

```sh
unzip -n dist/svg-to-threejs-signature.zip -d "$HOME/.agents/skills"
(cd "$HOME/.agents/skills/svg-to-threejs-signature" && npm ci --omit=dev)
```

</details>

<a id="prompts"></a>
<a id="demos"></a>

## 作品与提示词

| [Merry Christmas](examples/merry-christmas.svg) | [Orbital Jelly](examples/orbital-jelly.svg) |
| --- | --- |
| ![Merry Christmas](examples/merry-christmas.png) | ![Orbital Jelly](examples/orbital-jelly.png) |
| `dist/merry-christmas.html` | `dist/orbital-jelly.html` |
| `--theme holiday --particles 2600` | `--theme aurora --particles 2400` |

在 Skill 或源码目录运行 `npm run demos`，按终端打印的路径打开两份 HTML。已有同名文件时，新作品会保存在 `dist/demos-*` 子目录。

在 Codex 中可直接复制以下请求。有原稿时，附上 SVG 或指定路径。

> 使用 `$svg-to-threejs-signature` 手绘两行连笔英文 Merry Christmas。先写字，再画星芒。用 holiday 主题和 2600 个粒子，交付可编辑 SVG 和离线 HTML。

> 使用 `$svg-to-threejs-signature` 画一只戴着行星环的水母。先勾勒伞盖，再画触须和轨道。用 aurora 主题，检查竖屏时触须是否完整。

> 使用 `$svg-to-threejs-signature` 检查 signature.svg 的笔顺，保留原图比例，用 3000 个蓝色粒子生成 dist/signature.html。不要覆盖原稿。

> 使用 `$svg-to-threejs-signature` 把 logo.svg 导出到 src/logo.ts，在现有 Three.js 场景中逐笔绘制，保留页面布局和交互。

<a id="cli"></a>

## 命令行

已安装 Skill 时进入安装目录，跳过下面的克隆步骤。首次从源码运行时执行以下命令。

```sh
git clone https://github.com/Max-Samson/svg-to-threejs-signature.git
cd svg-to-threejs-signature
npm ci
```

以 [miles.svg](examples/miles.svg) 为例，先检查笔画（预期为 6 笔），再按需导出 HTML 或 TypeScript。

```sh
npm run generate -- examples/miles.svg --inspect
npm run generate -- examples/miles.svg --theme blue -o dist/miles.html
npm run generate -- examples/miles.svg -o dist/miles.ts
```

从 TS 模块导入 `SIGNATURE_PATHS`。每笔是一组居中、等比缩放的 `{ x, y, z }` 控制点，Y 轴向上。

<details>
<summary>参数与笔迹调整</summary>

| 参数 | 用途 |
| --- | --- |
| `-h, --help` | 显示命令帮助。 |
| `--inspect` | 仅输出 JSON 笔画报告，不写文件。检查编号、起止点和控制点数，留意标准错误里的素材遗漏提示。 |
| `-o, --output` | 指定 HTML 或 TypeScript 文件。默认在当前目录生成与输入同名的 HTML。 |
| `--theme` | 默认蓝光 `blue`、金色飘雪 `holiday` 或青紫星空 `aurora`。仅用于 HTML。 |
| `--particles` | HTML 粒子总数。默认取 1,200 和笔画数乘 8 中的较大值。 |
| `--ribbon` | 对从笔端出发、沿两侧往返闭合的粗笔迹近似提取中心线。 |
| `-r, --reverse` | 反转指定笔画的方向。编号从 0 开始，每条可绘制的子路径单独计数。 |
| `-e, --epsilon` | 以 SVG 坐标单位设置简化容差。默认为图案最长边的 1/1,500，设为 `0` 可关闭简化。 |

```sh
npm run generate -- "my signature.svg" --ribbon --reverse 0,2 --particles 1800 -o dist/ink.html
```

</details>

**准备 SVG** 按书写顺序排列路径，每个子路径算一笔。支持线段、折线、多边形、圆、椭圆、矩形和分组变换。先把文字和位图转成路径，展开 `<use>`。填充、遮罩和滤镜不参与采样。普通闭合轮廓请省略 `--ribbon`。

## 更新与卸载

先将自定义 SVG 和成品保存在技能目录之外。更新后在安装目录重新执行 `npm ci --omit=dev`。

| 安装方式 | 更新 | 卸载 |
| --- | --- | --- |
| Skills CLI | `npx skills update svg-to-threejs-signature` | `npx skills remove svg-to-threejs-signature -a codex` |
| Git | 进入克隆目录运行 `git pull --ff-only` | 移走该技能的克隆目录 |
| ZIP | 移走旧目录，再解压新包 | 移走解压出的技能目录 |

Skills CLI 的项目级命令在项目根目录运行。全局安装时给更新或卸载命令加 `-g`。

<a id="faq"></a>

## 常见问题

- **找不到 Skill** 检查项目或用户目录下的 `.agents/skills/svg-to-threejs-signature/SKILL.md`。在对应项目中重启 Codex。
- **缺少笔画** 检查 `--inspect` 的警告。显式隐藏的图层会跳过，请将 CSS 控制的可见性写入元素属性。
- **画面静止** 系统开启“减少动态效果”时直接显示成图。若提示缺少 WebGL 2，请检查浏览器图形加速。
- **文件已存在** 生成器不会覆盖文件，用 `-o` 指定新名称。

<a id="development"></a>

## 开发与验证

在源码目录执行 `npm ci` 后运行 `npm run verify`。需要 Chrome 和 Python 3.9+。验证依次执行 [命令行测试](test/)、[浏览器测试](scripts/check-browser.mjs) 和[打包验证](scripts/package.py)。

单独运行 `npm run package` 可重新生成 Skill 安装包 `dist/svg-to-threejs-signature.zip` 和离线作品包 `dist/offline-demos.zip`。

## 许可

[Apache-2.0](LICENSE) · [来源说明](NOTICE)。生成的 HTML 内含 Three.js 的 MIT 许可证。
