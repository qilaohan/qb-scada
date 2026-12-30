# qb-scada

**qb-scada** 是基于 Vue 3 和 TypeScript 的开源 Web SCADA 组态设计器与渲染器，内置 146 个图元，支持在 **2D 平面与 2.5D 立体视图**之间切换。你可以拖放设备、连接管线，也可以通过文字描述和参考图让 **AI 生成组件**，或在浏览器里**编写绘图代码**，实时预览自定义组件。接入 HTTP、WebSocket 或 MQTT 数据源后，通过可视化配置将点位值映射到设备动效和告警规则，让风机随转速变化、水箱液位随读数升降、仪表在越限时变色。

**[快速开始](#快速开始) · [使用手册](docs/guide.md) · [集成指南](docs/integration.md) · [AI 生成设备](docs/ai.md) · [开发与贡献](CONTRIBUTING.md)**

![中央空调冷站设计界面，左侧展开暖通空调设备库，画布展示冷却塔、冷水机组、循环泵和管线](https://raw.githubusercontent.com/qilaohan/qb-scada/main/docs/images/designer.png)

## 快速开始

进入源码根目录，使用 Node.js 22.22.1+（22.x）或 24.11+ 与 pnpm。开发环境使用 Node.js 24.18 和 pnpm 12.16。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

使用桌面版 Chrome 或 Edge 打开终端打印的本地网址。工作台直接使用浏览器存储和模拟数据，首次启动无需账号、数据库、业务后台或 AI 服务。

1. 点击「中央空调冷站」下的 **使用模板**，工作台会创建一个本地副本。
2. 在左侧搜索「泵」，拖到画布上。从一个设备的连接点拖到另一个设备，创建管线。
3. 选中设备，通过「数据」和「联动」调整绑定。点击 **预览**，观察运行效果。按 Esc 返回编辑。
4. 按 Ctrl + S 保存，返回工作台，点击 **运行**。也可以点击 **导出**，把下载的 JSON 拖回工作台查看。
5. 在另一台电脑上选择 **导入编辑**，继续修改这份图纸。

![工作台内置冷站、给排水与换热、新风和循环供水四套模板](https://raw.githubusercontent.com/qilaohan/qb-scada/main/docs/images/workbench.png)

## 选用哪种入口

| 需求 | 入口 | 最小交付物 |
| --- | --- | --- |
| 给设计人员提供在线工具 | `pnpm build` | 整个 `dist/` 目录 |
| 在 Vue 3 管理系统中编辑 | `qb-scada` 和 `qb-scada/style.css` | 安装组件包 |
| 在 Vue 3 监控页面展示 | `qb-scada/renderer` | 安装组件包，按需引入 |
| 在 HTML、React 或其他项目中展示 | `pnpm build:sdk` | `sdk/scada.js` 与项目及第三方许可声明 |
| 生成可绑定点位的设备 | `qb-scada/ai` | 可选的兼容模型接口或自定义服务 |

Demo 与宿主工程使用相同的设计器、图纸协议、设备绘制和联动引擎。独立渲染入口不挂载编辑界面。代码示例见 [Demo](demo/App.vue)、[Vue 接入示例](examples/vue/App.vue) 和 [原生 HTML 示例](examples/html/index.html)。

## 设计器能力

- **画布编辑**　支持拖放、框选、吸附、旋转、镜像、图层顺序、撤销重做和管线锚点。2D 平面与 2.5D 立体共用设备、点位和连线。
- **工业图元**　15 组、146 个可选图元，覆盖暖通空调、给排水、新风、配电等场景。自定义组件设计器可以修改外形、字段和联动，导入导出组件文件。
- **数据与事件**　支持模拟、HTTP 轮询、WebSocket、MQTT over WebSocket 和宿主推送。可以设置属性映射、越限恢复、设备点击等事件。
- **图纸管理**　浏览器默认使用 IndexedDB，支持多张图纸、自动草稿、最近五份历史和个人组件库。接入系统可替换持久化、组件库和 AI 接口。
- **AI 组件生成**　输入描述、动效要求和可选参考图。模型生成受限绘图指令，由 Worker 校验，再检测双视图动效。用户确认后加入组件库。

## 在已有 Vue 3 工程中使用

在 Vue 3.5 项目中通过 npm 安装组件库。

```bash
npm install qb-scada
```

使用 pnpm 的项目可执行 `pnpm add qb-scada`。

<details>
<summary>从源码安装本地版本</summary>

在 qb-scada 仓库根目录执行 `pnpm pack`，将生成的安装包复制到接入项目根目录，执行以下命令。

```bash
pnpm add ./qb-scada-0.1.0.tgz
```

</details>

```vue
<script setup lang="ts">
import { ScadaDesigner } from 'qb-scada'
import 'qb-scada/style.css'
</script>

<template>
  <main style="height: 100dvh">
    <ScadaDesigner drawing-id="plant-01" scope="my-app" />
  </main>
</template>
```

宿主提供 Vue 3.5 和具有明确高度的容器。传入 `storage` 可以接管读取、保存和版本控制。接口定义、部署要求和 BearClaw 适配示例见 [集成指南](docs/integration.md)。

## 只运行图纸

运行 `pnpm build:sdk`，用静态服务器打开 `sdk/index.html`。页面自带新风机示例，也可以选择导出的图纸。要集成到自己的页面，可以将下面代码放在与 `scada.js` 同级的 HTML 文件中。

```html
<div id="monitor" style="height: 80vh"></div>
<script type="module">
  import { render, sampleDrawing } from './scada.js'

  const view = await render(document.querySelector('#monitor'), sampleDrawing())
  window.addEventListener('pagehide', () => view.destroy(), { once: true })
</script>
```

![独立渲染器运行新风机系统](https://raw.githubusercontent.com/qilaohan/qb-scada/main/docs/images/viewer.png)

## 图纸与数据边界

| 内容 | 保存与交换方式 |
| --- | --- |
| 模拟图纸 | 导出普通 JSON，可编辑或直接渲染 |
| 含外部连接的图纸 | 导出加密的 `.scada.json`，口令至少 12 位。导入后外部连接暂停，检查后逐项启用 |
| 本地数据 | 按网站来源和作用域存储。更换域名、端口、浏览器或清理站点数据会影响访问，请用导出文件备份 |
| 自定义组件 | 支持 v1/v2 组件 JSON。图纸保留绘制图层和联动，个人库另存创作源码 |
| 接口凭据 | 导出的完整加密图纸包含连接配置。公开展示可由宿主下发脱敏图纸并推送点位数据 |

当前读取 `version: 1` 的图纸，单张最多 2,000 个图元，文件导入上限 8 MB。图纸版本、组件版本与 npm 版本分别管理。

## 构建与部署

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 开发工作台 |
| `pnpm typecheck` / `pnpm test` | Vue 类型检查 / Node 测试 |
| `pnpm build` / `pnpm preview` | 构建并在本机预览静态站点 |
| `pnpm build:lib` | 生成 `lib/`、CSS 和 TypeScript 类型 |
| `pnpm build:watch` | 监听组件库 JS 与样式变更，类型变更后执行 `pnpm types` |
| `pnpm build:sdk` | 生成独立 ES 模块与 HTML 示例 |
| `pnpm check` | 顺序执行类型检查、测试及三种构建 |
| `pnpm pack` | 生成供其他工程安装的 tgz |

直接发布 `dist/` 的全部内容，可部署到站点子目录。使用 HTTPS 或 localhost，浏览器需要支持模块 Worker、OffscreenCanvas、Web Crypto 和 IndexedDB。请通过 HTTP 服务打开页面，直接双击 HTML 会受到模块加载限制。限制 CSP 或使用跨域数据接口时，请查看 [部署排查](docs/integration.md#部署排查)。

## 代码导航

| 目录 | 职责 |
| --- | --- |
| [demo](demo/) | 本地图纸工作台、文件查看和 AI 配置 |
| [src/editor](src/editor/) · [src/studio](src/studio/) | 图纸设计与设备组件创作 |
| [src/devices](src/devices/) · [src/scene](src/scene/) | 内置图元、模板、协议和文件保护 |
| [src/runtime](src/runtime/) · [src/data](src/data/) · [src/automation](src/automation/) | 渲染、订阅、数据映射和事件 |
| [src/storage.ts](src/storage.ts) · [src/ai.ts](src/ai.ts) | 默认适配器和扩展契约 |
| [skills](skills/) · [src/tests](src/tests/) | 绘图规则和回归测试 |

## 许可证与贡献

本项目从 BearClaw 的 SCADA 模块独立演进，采用 [MIT 许可证](LICENSE)。画布使用 Meta2d，编辑器与运行时的第三方依赖声明见 [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt)。欢迎通过 Issue 提交最小复现，或按 [贡献指南](CONTRIBUTING.md) 添加图元、模板和测试。
