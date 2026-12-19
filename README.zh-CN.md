# SVG 转 Three.js 粒子签名

[English](README.md)

把 SVG 变成逐笔写出的 3D 发光粒子动画。可以从命令行生成，也可以作为 Agent Skill 使用。成品是**一个可离线打开的 HTML 文件**，内含 Three.js 和粒子坐标。

![蓝色粒子逐笔写出 Nova，再画出下划线和星芒](examples/nova.webp)

## 运行示例

准备 Node.js 20.6 或更高版本，以及支持 WebGL 2 的浏览器。在仓库根目录运行

```sh
npm ci
npm run generate -- examples/nova.svg -o dist/nova.html
```

直接打开 `dist/nova.html`。移动指针可以拨开粒子，点击画布重播。系统开启“减少动态效果”时，页面直接显示完整图案。上方预览图为循环演示。

将 [nova.svg](examples/nova.svg) 换成自己的 SVG 即可生成新动画。脚本会自动创建输出目录，遇到同名文件会停止，请改用新文件名。

## 两个离线 Demo

安装依赖后运行 `npm run demos`。直接打开下表中的 HTML。如果任一文件已存在，两份新成品都会放入同一个 `dist/demos-*` 子目录，终端会打印实际路径。

| [Merry Christmas](examples/merry-christmas.svg) | [Orbital Jelly](examples/orbital-jelly.svg) |
| --- | --- |
| ![Merry Christmas](examples/merry-christmas.png) | ![Orbital Jelly](examples/orbital-jelly.png) |
| `dist/merry-christmas.html` | `dist/orbital-jelly.html` |
| `--theme holiday --particles 2600` | `--theme aurora --particles 2400` |

运行 `npm test` 检查命令行和 TS 导出。安装了 Chrome 时，运行 `npm run test:browser` 在临时目录重新生成三个示例，检查离线渲染、竖屏尺寸、减少动态效果和重播。

## 作为 Skill 使用

从源码运行 `npm run package` 生成安装包，需要 Python 3.9+ 和 npm。已有安装包可直接解压到技能目录。首次安装在终端运行以下命令。

```sh
unzip -n dist/svg-to-threejs-signature.zip -d "$HOME/.agents/skills"
cd "$HOME/.agents/skills/svg-to-threejs-signature"
npm ci --omit=dev
node scripts/generate.mjs examples/nova.svg --inspect
```

新建 Codex 会话后尝试以下请求。

> 使用 $svg-to-threejs-signature 把我的 sketch.svg 制作成粒子动画，保存为可离线打开的 dist/sketch.html。

## 调整笔迹

```sh
npm run generate -- "my signature.svg" --ribbon --reverse 0,2 --particles 1800 -o dist/ink.html
```

| 参数 | 用途 |
| --- | --- |
| `--inspect` | 仅输出 JSON 笔画报告，不写文件。检查编号、起止点和控制点数，留意标准错误里的素材遗漏提示。 |
| `-o, --output` | 指定 HTML 或 TypeScript 文件。默认在当前目录生成与输入同名的 HTML。 |
| `--theme` | 默认蓝光 `blue`、金色飘雪 `holiday` 或青紫星空 `aurora`。仅用于 HTML。 |
| `--particles` | HTML 粒子总数。默认取 1,200 和笔画数乘 8 中的较大值。 |
| `--ribbon` | 对从笔端出发、沿两侧往返闭合的粗笔迹近似提取中心线。 |
| `-r, --reverse` | 反转指定笔画的方向。编号从 0 开始，每条可绘制的子路径单独计数。 |
| `-e, --epsilon` | 以 SVG 坐标单位设置简化容差。默认为图案最长边的 1/1,500，设为 `0` 可关闭简化。 |

笔顺取自 SVG 文档顺序，连线只连接同一笔内相邻的粒子。支持路径、线段、折线、多边形、圆、椭圆、矩形和分组变换。文字和位图需先转为路径，`<use>` 引用需先展开。填充、遮罩和滤镜不参与采样。普通轮廓和闭合 Logo 请省略 `--ribbon`。

## 导出坐标

```sh
npm run generate -- examples/nova.svg -o dist/nova.ts
```

从生成的模块导入 `SIGNATURE_PATHS`。每笔对应一组 `{ x, y, z }` 控制点。图案居中并等比缩放，Y 轴向上，Z 轴加入轻微起伏与倾斜。粒子数量只影响 HTML 输出。

## 验证和打包

在源码目录运行 `npm ci` 后执行 `npm run verify`，需要本机 Chrome 和 Python 3.9+。它会依次运行命令行测试、浏览器测试和打包验证。打包时在临时目录重新解压安装，仅安装运行依赖，检查技能引用并跨目录生成 TS 和两份 HTML。安装依赖需要网络或已有 npm 缓存。

- `dist/svg-to-threejs-signature.zip` 包含 Skill、运行脚本、依赖清单、许可和 SVG 示例。
- `dist/offline-demos.zip` 包含两份可直接打开的 HTML、SVG 源文件和许可。查看成品无需 Node.js。
- 再次打包会更新上述两个 ZIP。单独生成用户文件仍保留同名保护。

## 许可

[Apache-2.0](LICENSE) · [来源说明](NOTICE)。生成的 HTML 内含 Three.js 的 MIT 许可证。
