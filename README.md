# qb-scada

**qb-scada** 是基于 Vue 3 和 TypeScript 的开源 Web SCADA 组态设计器与渲染器。拖入风机、水泵、机械臂和仪表，连接管线，再把设备读数绑定到动画和告警。内置 **164 个图元、7 套可运行模板**，支持用代码或 AI 创建自定义设备。

**[npm 安装](#npm-安装) · [快速开始](#快速开始) · [页面预览](#页面预览) · [使用手册](docs/guide.md) · [集成指南](docs/integration.md) · [下载最新版本](https://github.com/qilaohan/qb-scada/releases/latest)**

![新风机系统运行中，从 2.5D 立体切换到 2D 平面，风机叶轮和模拟读数持续更新](docs/images/view-switch.gif)

同一张新风机图纸，点击右上角的 **平面视图 / 立体视图** 即可切换。设备位置、管线和点位绑定保持不变。[查看静态截图](docs/images/viewer.png)

## npm 安装

在已有的 **Vue 3.5** 项目中安装 [qb-scada](https://www.npmjs.com/package/qb-scada)。

```bash
npm install qb-scada
```

使用 pnpm 可执行 `pnpm add qb-scada`。在 Vue 单文件组件里引入设计器和样式，给容器设置明确的高度。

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

`drawing-id` 标识图纸，`scope` 用于隔离不同应用的本地数据。默认保存在浏览器中，可传入 `storage` 接管读写和版本控制。详见 [Vue 接入示例](examples/vue/App.vue) 和 [集成指南](docs/integration.md)。

<details>
<summary>从本地 tgz 文件安装</summary>

从 [Releases](https://github.com/qilaohan/qb-scada/releases) 下载组件包，或在源码根目录执行 `pnpm pack`。将文件复制到 Vue 项目根目录，按实际版本替换文件名。

```bash
npm install ./qb-scada-0.2.0.tgz
```

</details>

## 快速开始

**直接体验工作台**　从 [最新版本](https://github.com/qilaohan/qb-scada/releases/latest) 下载 `qb-scada-web-<版本号>.zip`，解压后用静态服务器托管包含 `index.html` 的目录。用桌面版 Chrome 或 Edge 通过 HTTPS 或 localhost 访问。模板使用模拟数据，无需账号、数据库、业务后台或 AI 服务。

**从源码启动**　准备 Node.js 22.22.1+（22.x）或 24.11+ 和 pnpm。在仓库根目录运行以下命令，打开终端打印的本地网址。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

点击「新风机系统」的封面，切换 2.5D 与 2D 视图。想试试交互操作，回到工作台点击 **使用模板** 创建本地副本，再点设计器右上角的 **预览**，即可模拟风机启停和调节水阀开度。

## 页面预览

### 工作台与图纸管理

从中央空调冷站、给排水与换热、新风机、循环供水和三套[智能制造模板](docs/guide.md#智能制造模板)开始，也可以新建空白图纸。把导出的 JSON 拖进工作台可直接查看，选择 **导入编辑** 可继续修改。

![图纸工作台的模板、查看图纸、导入编辑和新建图纸入口](docs/images/workbench.png)

在 **系统组件 → 智能制造** 中可以单独拖入 18 种设备。打开「精密零件装配线」，沿 U 形工艺路线查看加工、装配、检测和入库过程。

**0.2.0 新增**　[钣金焊接生产线](docs/images/factory-0.png) · [精密零件装配线](docs/images/factory-1.png) · [包装与立体仓储](docs/images/factory-2.png) · [设备图鉴](docs/images/factory-devices.png)

已有项目请同步升级设计器和渲染器。图纸仍使用 `version: 1`，0.1.0 无法识别新增的设备类型。[查看 Vue 接入示例](docs/integration.md#使用智能制造模板)

![精密零件装配线，显示各工位运行状态、设备读数和物料流向](docs/images/factory-1.png)

### 拖放设备与连接管线

左侧组件库按暖通空调、给排水、供配电等 15 个分组展示图元。搜索「泵」，将设备拖到画布上，再从设备锚点拖到另一台设备的锚点。移动或旋转设备时，管线端点会跟随。右侧 **图纸 → 设备视图** 可以切换整张图纸的默认视图。

![中央空调冷站设计器，左侧为暖通空调图元，中间是冷却塔、冷水机组和循环泵，右侧为图纸设置](docs/images/designer.png)

<details>
<summary>查看 2D 循环供水图、图层顺序与保存记录</summary>

右侧 **结构** 可定位设备、文本和管线。按 `Ctrl + S` 保存图纸，左侧 **图纸** 保留最近五份手动保存前的历史版本。编辑过程中还会自动保存草稿。

![循环供水系统的 2D 编辑视图，左侧显示本机保存记录，右侧列出图层](docs/images/drawing-history.png)

</details>

### 数据源与设备绑定

在新风机模板中选中送风机，打开 **数据**，查看设备 ID `FA-01` 和模拟样本。接入现场数据时，可选择 HTTP 轮询、WebSocket、MQTT over WebSocket，或由宿主应用推送点位值。

![选中送风机后，数据面板显示外部设备 ID、测试设备数据和样本字段](docs/images/device-binding.png)

<details>
<summary>查看 MQTT 订阅配置与设备属性选择器</summary>

下图使用示例地址。订阅主题 `building/${deviceId}/state` 会根据设备 ID 展开为 `building/FA-01/state`。在 **联动 → 选择属性** 中，可以按字段名或路径搜索。右图展示模板的模拟样本。

| MQTT 数据源 | 设备属性 |
| --- | --- |
| ![MQTT 连接地址、订阅主题和数据根路径示例](docs/images/mqtt-source.png) | ![送风机模拟样本中的运行状态、变频频率、模式和报警字段](docs/images/device-fields.png) |

</details>

### 设备联动与交互事件

同一台送风机用两个字段驱动叶轮。`running` 决定是否旋转，`frequency` 决定转速。在 **联动 → 转速** 中试填 `38.5` Hz，可以看到动画速度为 `1.125` 倍。

| 叶轮启停 · 条件判断 | 转速 · 数值映射 |
| --- | --- |
| ![运行状态为 true 时启动叶轮，其他值暂停](docs/images/fan-rotation.png) | ![把 27 至 50 Hz 映射到 0.25 至 2 倍转速，试填 38.5 Hz](docs/images/fan-speed.png) |

<details>
<summary>查看「风机启停」开关的单击事件</summary>

选中开关，打开 **事件**。新风机模板的「模拟操作」仅在预览时改变模拟状态，退出后复原，不发送现场指令。也可配置单击、双击、属性变化、条件成立或恢复时打开详情、显示提示或通知宿主。

![风机启停开关的单击事件绑定到模拟操作](docs/images/fan-event.png)

</details>

### 自定义组件与 AI 生成

打开 **我的组件 → 组件设计器**，查看内置设备的绘图代码。新建组件后可编辑外形、字段和联动，同时预览 2.5D 与 2D 效果。

![组件设计器中的空调挂机绘图代码和两种视图的实时预览](docs/images/studio.png)

在工作台配置 **AI 设置** 后，进入 **我的组件 → AI 生成 / 导入组件**，输入设备描述和动效要求，也能上传参考图。AI 直接生成 `index.js`、`draw.js`、`fields.js`，浏览器渲染双视图供复核。可下载源码 ZIP，或通过 [组件 Skill](skills/scada-component/SKILL.md) 在外部工具生成并截图。下图右侧为内置卧式泵示例。[查看 AI 配置与生成步骤](docs/ai.md)

![创建设备组件窗口，左侧填写离心泵外观和动效，右侧展示内置卧式泵示例](docs/images/ai-component.png)

### 运行预览与监控

在设计器右侧的 **图纸 → 设备视图** 中选择 **2D 平面**，点击 **预览**，按 `Esc` 返回编辑。给排水与换热模板用橙、蓝、绿三色区分供水、回水和补水，底栏显示数据源接收状态、缺失点位和越限数量。

![给排水与换热系统的 2D 平面运行预览，两组换热回路、补水泵组和集水坑排水的模拟读数](docs/images/heat-exchange.png)

## 选用哪种入口

| 需求 | 入口 | 最小交付物 |
| --- | --- | --- |
| 给设计人员提供在线工具 | `pnpm build` | 整个 `dist/` 目录 |
| 在 Vue 3 管理系统中编辑 | `qb-scada` 和 `qb-scada/style.css` | 安装组件包 |
| 在 Vue 3 监控页面展示 | `qb-scada/renderer` | 安装组件包，按需引入 |
| 在 HTML、React 或其他项目中展示 | `pnpm build:sdk` | `sdk/scada.js` 与项目及第三方许可声明 |
| 生成可绑定点位的设备 | `qb-scada/ai` | 可选的兼容模型接口或自定义服务 |

Demo 与宿主工程使用相同的设计器、图纸协议、设备绘制和联动引擎。独立渲染入口不挂载编辑界面。代码示例见 [Demo](demo/App.vue)、[Vue 接入示例](examples/vue/App.vue) 和 [原生 HTML 示例](examples/html/index.html)。

## 只运行图纸

从 [Releases](https://github.com/qilaohan/qb-scada/releases/latest) 下载并解压 `qb-scada-sdk-<版本号>.zip`，或在源码目录运行 `pnpm build:sdk` 构建到 `sdk/`。用静态服务器打开其中的 `index.html`。页面自带新风机示例，也可以选择导出的图纸。要集成到自己的页面，可以将下面代码放在与 `scada.js` 同级的 HTML 文件中。

```html
<div id="monitor" style="height: 80vh"></div>
<script type="module">
  import { render, sampleDrawing } from './scada.js'

  const view = await render(document.querySelector('#monitor'), sampleDrawing())
  window.addEventListener('pagehide', () => view.destroy(), { once: true })
</script>
```

## 图纸与数据边界

| 内容 | 保存与交换方式 |
| --- | --- |
| 模拟图纸 | 导出普通 JSON，可编辑或直接渲染 |
| 含外部连接的图纸 | 导出加密的 `.scada.json`，口令至少 12 位。导入后外部连接暂停，检查后逐项启用 |
| 本地数据 | 按网站来源和作用域存储。更换域名、端口、浏览器或清理站点数据会影响访问，请用导出文件备份 |
| 自定义组件 | 支持三文件源码 JSON 和 v1/v2 组件 JSON。图纸保留绘制图层和联动，个人库另存创作源码 |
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

## 联系与交流

想交流组态设计、设备接入，或分享你用 qb-scada 搭建的监控画面？欢迎加我的微信 **QB**，备注 `qb-scada`。关注微信公众号 **「古法编程大师」**，获取项目更新和开发实战分享。

<p align="center">
  <a href="docs/images/wechat-qb.jpg"><img src="docs/images/wechat-qb.jpg" width="288" alt="扫码添加作者微信 QB"></a>
  <a href="docs/images/wechat-official.jpg"><img src="docs/images/wechat-official.jpg" width="276" alt="扫码关注微信公众号古法编程大师"></a>
</p>

<p align="center">用微信扫一扫，或点击二维码查看原图。</p>
