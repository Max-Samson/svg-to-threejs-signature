# SVG 转 Three.js 粒子签名

[English](README.md) · [简体中文](README.zh-CN.md) · [Skill](SKILL.md) · [Apache-2.0](LICENSE)

用 Codex 或命令行把 SVG 签名、Logo 和线稿变成逐笔绘制的 3D 粒子动画。分享一个 **离线 HTML** 即可播放，也可以导出 TypeScript 路径接入自己的 Three.js 场景。

![蓝色粒子逐笔写出 Nova，最后画出下划线和星芒](examples/nova.webp)

[快速开始](#quick-start) · [安装方式](#install) · [提示词](#prompts) · [作品](#demos) · [命令行](#cli) · [常见问题](#faq) · [开发](#development)

<a id="quick-start"></a>

## 快速开始

准备 Node.js 20.6+、npm 和 Git。在项目根目录用 macOS、Linux 或 WSL 终端执行以下命令。第一行通过 [Skills CLI](https://github.com/vercel-labs/skills) 安装到当前项目，第二行安装生成器依赖。

```sh
npx skills add Max-Samson/svg-to-threejs-signature -a codex -p -y
(cd .agents/skills/svg-to-threejs-signature && npm ci --omit=dev)
```

在这个项目里打开 Codex，粘贴下面的请求。

> 使用 `$svg-to-threejs-signature`，用自带的 nova.svg 生成蓝色粒子动画，保存到当前项目的 dist/nova.html。检查笔顺和点击重播效果。

用支持 WebGL 2 的浏览器直接打开 `dist/nova.html`。移动指针拨开粒子，点击画布重播。上方预览会循环播放，HTML 默认播放一次。

<details>
<summary>不用 Codex 验证安装并生成两个 Demo</summary>

```sh
skill=".agents/skills/svg-to-threejs-signature"
node "$skill/scripts/generate.mjs" "$skill/examples/nova.svg" --inspect
node "$skill/scripts/demos.mjs" ./particle-demos
```

预期看到 `"strokeCount": 5`，随后终端打印两份 HTML 的路径。全局安装请把 `skill` 改为 `"$HOME/.agents/skills/svg-to-threejs-signature"`。

</details>

<a id="install"></a>

## 其他安装方式

选一种即可。已完成快速开始可直接跳到[提示词](#prompts)。详见 [Codex 技能目录](https://developers.openai.com/codex/skills/)。

<details>
<summary>全局安装 · 所有项目可用</summary>

```sh
npx skills add Max-Samson/svg-to-threejs-signature -a codex -g -y
(cd "$HOME/.agents/skills/svg-to-threejs-signature" && npm ci --omit=dev)
```

</details>

<details>
<summary>让 Codex 安装</summary>

> 请从 https://github.com/Max-Samson/svg-to-threejs-signature 安装这个 Skill 到当前项目的 .agents/skills/svg-to-threejs-signature。进入安装目录运行 npm ci --omit=dev，再用 --inspect 检查 examples/nova.svg，告诉我笔画数。

</details>

<details>
<summary>用 Git 克隆到全局或当前项目</summary>

以下命令全局安装。仅当前项目使用时，在项目根目录把第一行改为 `dir=".agents/skills"`。

```sh
dir="$HOME/.agents/skills"
mkdir -p "$dir"
git clone https://github.com/Max-Samson/svg-to-threejs-signature.git "$dir/svg-to-threejs-signature"
(cd "$dir/svg-to-threejs-signature" && npm ci --omit=dev)
```

</details>

<details>
<summary>从构建好的 ZIP 首次安装</summary>

在源码目录运行 `npm run package` 生成专用安装包，或把下面的路径换成已有安装包的路径。GitHub 的 Download ZIP 是源码包，解压后还需构建。

```sh
unzip -n dist/svg-to-threejs-signature.zip -d "$HOME/.agents/skills"
(cd "$HOME/.agents/skills/svg-to-threejs-signature" && npm ci --omit=dev)
```

</details>

<a id="prompts"></a>

## 可直接复制的提示词

有原稿时附上 SVG 或指定文件路径。只有文案时，Codex 可以先绘制 SVG，再调用生成器。

**英文贺卡**

> 使用 `$svg-to-threejs-signature` 手绘两行连笔英文 Merry Christmas。先写字，再画星芒。用 holiday 主题和 2600 个粒子，交付可编辑 SVG 和离线 HTML。

**创意线稿**

> 使用 `$svg-to-threejs-signature` 画一只戴着行星环的水母。先勾勒伞盖，再画触须和轨道。用 aurora 主题，检查竖屏时触须是否完整。

**个人签名**

> 使用 `$svg-to-threejs-signature` 检查 signature.svg 的笔顺，保留原图比例，用 3000 个蓝色粒子生成 dist/signature.html。不要覆盖原稿。

**网站集成**

> 使用 `$svg-to-threejs-signature` 把 logo.svg 导出到 src/logo.ts，在现有 Three.js 场景中逐笔绘制，保留页面布局和交互。

<a id="demos"></a>

## 两个离线 Demo

在源码或 Skill 目录安装依赖后运行 `npm run demos`。直接打开下表中的 HTML。如果任一文件已存在，两份新成品都会放入同一个 `dist/demos-*` 子目录，终端会打印实际路径。

| [Merry Christmas](examples/merry-christmas.svg) | [Orbital Jelly](examples/orbital-jelly.svg) |
| --- | --- |
| ![Merry Christmas](examples/merry-christmas.png) | ![Orbital Jelly](examples/orbital-jelly.png) |
| `dist/merry-christmas.html` | `dist/orbital-jelly.html` |
| `--theme holiday --particles 2600` | `--theme aurora --particles 2400` |

<a id="cli"></a>

## 命令行

下面的命令在源码仓库根目录运行。首次使用先克隆并安装依赖。已经安装 Skill 的用户也可以直接进入安装目录运行生成命令。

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

### 调整笔迹

```sh
npm run generate -- "my signature.svg" --ribbon --reverse 0,2 --particles 1800 -o dist/ink.html
```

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

### 准备 SVG

笔顺取自 SVG 文档顺序，连线只连接同一笔内相邻的粒子。支持路径、线段、折线、多边形、圆、椭圆、矩形和分组变换。文字和位图需先转为路径，`<use>` 引用需先展开。填充、遮罩和滤镜不参与采样。普通轮廓和闭合 Logo 请省略 `--ribbon`。

### 导出坐标

```sh
npm run generate -- examples/nova.svg -o dist/nova.ts
```

从生成的模块导入 `SIGNATURE_PATHS`。每笔对应一组 `{ x, y, z }` 控制点。图案居中并等比缩放，Y 轴向上，Z 轴加入轻微起伏与倾斜。粒子数量只影响 HTML 输出。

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

**Codex 找不到 Skill？**

确认 `svg-to-threejs-signature/SKILL.md` 位于项目或用户的 `.agents/skills/` 下，且没有多套一层文件夹。项目级安装需在对应项目内使用。如果列表没有刷新，重启 Codex。

**为什么文字或图层消失了？**

运行 `--inspect` 查看提示。先把文字和位图转成路径，展开引用。显式隐藏的几何会跳过，样式表无法完整解析，请把显示状态写入元素属性。

**为什么只看到静态图或 WebGL 提示？**

系统开启“减少动态效果”时会直接成图。若提示不支持 WebGL 2，请检查浏览器图形加速或换用支持 WebGL 2 的浏览器。

**遇到 Output already exists 怎么办？**

生成器保护已有文件。用 `-o dist/signature-v2.html` 指定新名称，或用 `npm run demos` 在新子目录复现示例。

<a id="development"></a>

## 开发与验证

| 源码目录 | 用途 |
| --- | --- |
| [SKILL.md](SKILL.md) · [agents/](agents/) | 调用条件、工作流程与界面配置 |
| [scripts/](scripts/) | SVG 解析、Three.js 渲染、示例生成、浏览器测试与打包 |
| [examples/](examples/) | 可编辑 SVG 和预览图 |
| [test/](test/) | 命令行和路径导出测试 |

```sh
npm ci
npm run verify
```

完整验证需要 Chrome 和 Python 3.9+，依次执行 `npm test`、`npm run test:browser` 和 `npm run package`。打包时在临时目录重新解压安装，仅安装运行依赖，检查技能引用并跨目录生成 TS 和两份 HTML。安装依赖需要网络或已有 npm 缓存。

- `dist/svg-to-threejs-signature.zip` 包含 Skill、运行脚本、依赖清单、许可和 SVG 示例。
- `dist/offline-demos.zip` 包含两份可直接打开的 HTML、SVG 源文件和许可。查看成品无需 Node.js。
- 再次打包会更新上述两个 ZIP。单独生成用户文件仍保留同名保护。

## 许可

[Apache-2.0](LICENSE) · [来源说明](NOTICE)。生成的 HTML 内含 Three.js 的 MIT 许可证。
