---
name: scada-component
description: 为 qb-scada 生成或修改可导入的设备组件三份脚本，渲染 2D 和 2.5D 双状态 PNG，检查外观与属性联动。适用于设备描述、参考图、组件源码或设计器导出的三文件 JSON。
---

# 创建设备与复核截图

1. 读取 [三文件规范和示例](scripts.md)。按需求选择模板并生成 `index.js`、`draw.js`、`fields.js`。修改已有组件时保留未要求改变的结构与联动。使用个人组件的受限语法，不执行模型或用户提供的 JS 模块。
2. 将三个字符串按 `index`、`draw`、`fields` 打包为 UTF-8 的 `*.scada-component.json`，或先写到同一目录的三个同名 JS 文件。使用 JSON 序列化器保留引号与换行。
3. 在本地调用 [渲染脚本](scripts/render.mjs)。输入为上述 JSON 的路径或三个文件所在目录，第二个参数为输出 PNG 文件名。脚本成功时 stdout 输出带 preview 路径及 report 的 JSON。失败时按报错修正对应文件并重试，勿使用上次生成的截图。
4. 打开 PNG 检查实际像素。上排为 2.5D，下排为 2D，左列为停机或低值，右列为运行或高值。与用户需求和参考图逐项核对轮廓、连接、材质、动态部件遮挡及两种状态的变化。结合 report 和 fields 核对路径、周期、调速与方向。静态截图无法证明实际转速。修正后重新渲染，若无法查看图片则说明只做了哪些检查。
5. 交付可在「我的组件 → 导入设备组件」加载的源码 JSON，按需附上三个文件和复核截图。若调用方要求纯 JSON，直接返回三键对象。

## 调用环境

在 qb-scada 仓库根目录运行。首次使用或渲染逻辑变化后先运行 `pnpm build:lib`。命令行需 Playwright 与 Chromium，缺少浏览器时运行 `pnpm exec playwright install chromium`，或通过环境变量 `SCADA_CHROMIUM_PATH` 指向已有 Chromium。

```sh
node skills/scada-component/scripts/render.mjs pump.scada-component.json pump.png
```

单独安装本 Skill 后，将命令中的脚本路径替换为本目录的实际路径，在安装了支持三文件的 qb-scada 和 playwright 的项目中运行。也可在浏览器调用 `qb-scada/preview` 的 `renderComponent(files)`，或在 Node 服务中调用 `qb-scada/preview/node` 的 `renderInBrowser(browser, files)`。两个函数均返回包含 PNG 数据 URL 和检测报告的 Promise，字段为 preview、report。截图过程无需模型密钥。
