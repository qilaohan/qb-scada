# 接入 qb-scada

在 Vue 3.5 项目中运行 `npm install qb-scada`。如需从源码打包安装，请参阅 [README](../README.md)。项目提供 ES 模块，需浏览器 DOM。SSR 应用请在客户端加载编辑器。

| 导入路径 | 主要导出 |
| --- | --- |
| `qb-scada` | ScadaDesigner、ScadaRenderer、createBrowserStorage、createBrowserLibrary、scene、七个模板工厂、lockFile、unlockFile |
| `qb-scada/renderer` | ScadaRenderer、render、sampleDrawing、scene、displayScene |
| `qb-scada/runtime` | render、sampleDrawing、RenderOptions |
| `qb-scada/ai` | createOpenAIProvider、listModels、ScadaAIProvider |
| `qb-scada/studio` | ComponentStudio、LibraryItem |
| `qb-scada/style.css` | 编辑器和组件设计器样式 |

## 使用智能制造模板

在 Vue 项目中安装 `qb-scada@0.2.0` 或更新版本。模板从主入口 `qb-scada` 导入，每次调用都会生成独立图纸。下面的示例在组件初始化时创建一次图纸，避免重新渲染时重建所有图元。

| 创建函数 | 图纸 |
| --- | --- |
| `fabricationExample()` | 钣金焊接生产线 |
| `assemblyExample()` | 精密零件装配线 |
| `warehouseExample()` | 包装与立体仓储 |

```vue
<script setup lang="ts">
import { ScadaRenderer, assemblyExample } from 'qb-scada'

const drawing = assemblyExample()
</script>

<template>
  <div style="height: 75vh">
    <ScadaRenderer :drawing="drawing" />
  </div>
</template>
```

需要编辑时，将图纸传给 `ScadaDesigner` 的 `initial`，并引入 `qb-scada/style.css`。使用新的 `drawing-id`，以免加载已有保存记录。嵌入独立 SDK 的项目也要更新 `scada.js`，旧版无法识别新设备。[查看设备点位和模拟操作](guide.md#智能制造模板)

## 保存到自己的后端

工作台负责分配图纸 ID、列表、删除、权限和导航。设计器只依赖 `load`、`save` 两个异步方法。组件挂载后按 ID 加载，切换 ID 会释放旧画布。保持适配器对象引用稳定。

```vue
<script setup lang="ts">
import { ScadaDesigner, type DrawingStorage, type Drawing } from 'qb-scada'
import 'qb-scada/style.css'

const storage: DrawingStorage = {
  async load(id) {
    const response = await fetch('/api/drawings/' + encodeURIComponent(id))
    if (response.status === 404) return undefined
    if (!response.ok) throw Error('读取图纸失败')
    return response.json() as Promise<Drawing>
  },
  async save(record) {
    const response = await fetch('/api/drawings/' + encodeURIComponent(record.id), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record)
    })
    if (response.status === 409) throw Error('图纸有新版本，请先导出当前修改')
    if (!response.ok) throw Error('保存失败')
    return response.json() as Promise<Drawing>
  }
}
</script>

<template>
  <div style="height: 85vh">
    <ScadaDesigner drawing-id="station-1" scope="workshop-a:user-42"
      :storage="storage" />
  </div>
</template>
```

正式读写契约是 `{ id: string, revision: number, content: Scene }`，其中 `content` 是图纸对象。服务端在同一事务中校验版本和更新记录，成功返回最新记录。只有允许创建新图的情况才返回 `undefined`。加载失败要抛错，避免把读取失败当作新建。已有记录优先，空记录会使用 `initial` 或冷站示例。空白图使用 `{ version: 1, name: '新建画面', pens: [] }`。

`save` 收到完整连接配置。宿主应控制编辑接口的访问权限，保护凭据并为只读用户提供脱敏内容。正式保存失败时，设计器保留未保存状态。浏览器草稿独立于存储适配器。

| 设计器属性 | 用途 |
| --- | --- |
| `drawingId` | 默认 `default`，不同图纸分配不同 ID |
| `scope` | 默认 `qb-scada`，用于区分本地草稿、密钥上下文和个人库。建议带应用、租户、账号信息 |
| `initial` | 无记录时的初始 Scene。传入稳定对象 |
| `storage` | 自定义读写接口，省略则使用 IndexedDB |
| `componentLibrary` | `get()` 返回 `{content, revision}`，content 是组件数组的 JSON 字符串。`save({content, revision})` 返回新版本号，省略时使用本地个人库 |
| `ai` | [模型适配器](ai.md)，省略时可手动设计和导入组件 |

`@back` 由宿主处理返回导航。`@save` 在成功后提供最新 Drawing，`@action` 转发业务事件，`@error` 报告加载和保存错误。Vue ref 暴露 `save()` 与 `exportFile()`。保存成功以事件为准。

默认存储还提供 `list()`、`history(id)` 和 `remove(id)`。只让使用默认存储的设计器自己管理保存历史。自定义服务的历史版本由业务系统负责。

## BearClaw 接入示例

保留图纸列表、账号权限、分享令牌、只读内容生成和路由。原来的图纸 API 使用字符串 content，适配器负责转换。以下示例针对列表已经创建的图纸，沿用每次更新后版本加一的接口约定。

```ts
import type { DrawingStorage } from 'qb-scada'
import { drawings, personalLibrary } from '@/api/visual/scada'

export const storage: DrawingStorage = {
  async load(id) {
    const row = await drawings.get(Number(id), true)
    return { id, revision: row.revision, content: JSON.parse(row.content) }
  },
  async save({ id, content, revision }) {
    const ok = await drawings.update({
      id: Number(id), revision, name: content.name, content: JSON.stringify(content)
    })
    if (!ok) throw Error('图纸未保存')
    return { id, revision: revision + 1, content }
  }
}

export const componentLibrary = personalLibrary
export const ai = drawings.generate
```

编辑路由传入 `:storage="storage"`、`:component-library="componentLibrary"`、`:ai="canGenerate ? ai : undefined"`。用户无编辑权限时使用只读接口和渲染器。要兼容访问租户，scope 同时包含登录租户、访问租户、用户 ID。切换账号时重新挂载组件。

对已由服务端移除连接、手动样本和交互动作的分享内容，调用 `displayScene(row.content)`，将返回的 `drawing` 和 `{ hostSources }` 分别交给渲染器。该函数用于适配只读格式，权限检查和脱敏在服务端完成。

## Vue 渲染器

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ScadaRenderer, sampleDrawing } from 'qb-scada/renderer'

const drawing = sampleDrawing()
const monitor = ref<InstanceType<typeof ScadaRenderer>>()
const options = { hostSources: ['default'] }

function feed() {
  monitor.value?.push('default', {
    properties: { temperature: 25.1, humidity: 48 }
  }, 'TH-01')
}
</script>

<template>
  <div style="height: 600px">
    <ScadaRenderer ref="monitor" :drawing="drawing" :options="options" @ready="feed" />
  </div>
</template>
```

`drawing` 支持 Scene、JSON 字符串、Blob/File 和加密信封。`options.password` 用于加密文件。更换 drawing 或 options 引用会重建运行实例，实时点位使用 `push`。`flat` 可切换平面视图。通过 `@status` 接收缺失和越限数量，`@action` 接收交互，`@error` 处理加载异常。

## JavaScript SDK

```js
import { render, sampleDrawing } from './scada.js'

const view = await render(document.querySelector('#monitor'), sampleDrawing(), {
  hostSources: ['default'],
  onStatus: (missing, alarms) => console.log({ missing, alarms }),
  onAction: event => console.log(event.key, event.deviceId)
})
view.push('default', { properties: { running: true } }, 'FA-01')
view.setFlat(true)
// 在路由离开、切图或组件卸载时调用 view.destroy()
```

- 默认模拟源自动运行，外部源等待宿主推送。`hostSources` 显式接管指定源，模拟源也可接管。
- `push(sourceId, packet, deviceId?)` 的报文结构需匹配点位路径。省略设备 ID 时分发给该源的全部设备。未配置为宿主源的 ID 会抛错。
- 仅对已检查的图纸启用 `connect: true`。暂停的源和宿主接管的源仍等待推送。Demo 的运行页面可为已确认的本地图纸开启连接。
- SDK 转发「通知业务系统」事件，业务动作由宿主根据事件标识和权限处理。SDK 实例使用完毕调用 `destroy()` 释放监听、动画和连接。

## 部署排查

| 现象 | 检查点 |
| --- | --- |
| 空白或高度为零 | 宿主容器需有实际高度，设计器可通过 `--qb-scada-height` 调整 |
| 编辑器图形未加载 | 使用支持模块 Worker、OffscreenCanvas 的现代浏览器。检查 CSP 中 Worker 和图元模块所需的 blob: 来源与脚本 MIME |
| HTTPS 页面不能访问设备 | 检查 HTTPS/WSS、跨域预检、代理和服务端允许的请求头 |
| 切换浏览器后图纸为空 | 浏览器按来源保存，使用导出文件迁移 |
| 刷新后没有模型设置 | AI 配置只在当前标签页同源会话保留。检查会话存储权限 |

本地开发可先执行 `pnpm build:lib`，再运行 `pnpm build:watch`，在宿主用 `link:../qb-scada` 引用。发布前通过 [Vue 示例](../examples/vue/README.md) 验证打包文件。Vue 由宿主提供，组件库内置图元注册模块和 Worker。
