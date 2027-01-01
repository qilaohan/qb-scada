# AI 生成设备组件

模型直接输出组件设计器的三个文件。`index.js` 注册尺寸、模板和主题色，`draw.js` 绘制设备，`fields.js` 绑定点位、动效与参数。[完整规范与示例](../skills/scada-component/scripts.md) 同时用于浏览器提示词和外部 Skill。

## 通过工作台配置

1. 进入「AI 设置」，填写兼容 Chat Completions 的服务根地址，例如 `https://gateway.example.com/v1`。程序会追加 `/chat/completions`。
2. 填写个人 API Key 或使用无需密钥的本地服务。点击「测试并获取模型」会请求 `GET /models`。若网关没有该接口，手动输入模型 ID 即可。模型列表可访问只代表该接口可用。
3. 仅在模型支持 `image_url` 输入时勾选「支持图片」。启用 AI 复核后，每轮本地检测成功会增加一次模型调用。允许 1 到 3 轮绘制，包含首次生成。
4. 保存配置，进入图纸，打开「我的组件 → AI 生成 / 导入组件」。输入需求，可选参考图和动效，点击「AI 生成」。
5. 检查运行和停止状态、2D 和 2.5D 效果。确认后点击「加入我的组件并放置」。在「组件设计器」继续编辑原始脚本，从「数据」和「联动」调整现场点位。也可直接下载复核截图、源码 ZIP 或三文件 JSON。JSON 可重新导入，ZIP 解压后可供外部工具使用。

例如可以输入“画一台蓝灰色离心风机，带银色底座、圆形进气口和明显可见的叶轮”。动效填写“通电旋转，停机静止，转速跟随频率”。

下图由三文件规范里的卧式增压泵示例渲染，展示视觉模型复核时收到的四帧画面。

![卧式增压泵的双视图复核截图，上排立体，下排平面，左停右启](images/ai-review.png)

## DeepSeek 实测样例

使用 `deepseek-flash` 生成[立式补水罐源码 JSON](examples/deepseek-tank.scada-component.json) 时，本地校验发现第 17 层参数无效。模型根据反馈修正后，浏览器把四格截图和联动报告发给模型复核。可以直接导入这份 JSON，或运行以下命令离线复现截图。

```sh
node skills/scada-component/scripts/render.mjs docs/examples/deepseek-tank.scada-component.json tank.png
```

![立式补水罐的低液位和高液位，上排立体，下排平面](images/deepseek-tank.png)

左列为 0.72 米，右列为 3.12 米。检查深青色液体是否从底部向上增多。空窗底色由 `g.level` 的材质决定，液体颜色优先使用 `fields.js` 的 `waterColor`。早期测试中模型漏判了这两种颜色互换的问题，因此浏览器回归测试还会直接统计高、低液位图中的液体像素。

## 数据流

- 参考图支持 JPG、PNG 和 WebP，最多 8 MB、3200 万像素。浏览器将最长边缩至 800 像素以内。文本模型收到空间色彩采样，视觉模型还可接收压缩图像。复核阶段可接收双视图截图。
- 浏览器只解析注册信息与联动 JSON，在 Worker 中通过 [受限解释器](../src/studio/drawingProgram.js) 展开绘图语句，不加载模型生成的 JS 模块。每个文件最多 16000 字符，可选 15 个行为模板。要新增引擎行为，请扩展内置图元。
- 本地使用组件设计器的模拟报文和实际联动规则渲染两种状态。路径未匹配、主联动无变化或动效被遮挡会反馈给模型修正。视觉复核接收源码、报告和 640 × 440 PNG，上排立体、下排平面，左停右启或左低右高。文本模型只接收源码和检测报告。截图固定叶轮相位以便比较，周期和转向需结合源码与实时预览确认。
- 复核不通过时，下一轮携带上轮源码和修改意见。达到轮数上限且本地检查通过时可人工确认。关闭 AI 复核仍在本地渲染并检查。
- 配置使用当前标签页的 sessionStorage，关闭会话或点击「清除配置」可清理。浏览器可读会话内容，共享部署建议使用宿主代理持有长期凭据。模型接口需允许浏览器来源和 Authorization 等请求头。
- AI 服务只参与生成与复核。运行图纸、浏览内置模板、手动创建和导入组件均无需配置模型。

## 在项目中注入

```ts
import { createOpenAIProvider } from 'qb-scada/ai'

const ai = createOpenAIProvider({
  baseURL: 'https://gateway.example.com/v1',
  model: 'your-model-id',
  vision: true,
  review: true,
  attempts: 3
})
```

把 `ai` 作为 `<ScadaDesigner :ai="ai" />` 的属性传入。也可使用 [ScadaAIProvider](../src/ai-types.ts) 接入自有服务。

| 方法 | 约定 |
| --- | --- |
| `models()` | 返回 `{id: number, name: string, model: string, vision: boolean}[]` |
| `design(request, signal)`，review 为 false | 返回 `{files: StudioFiles, visual: boolean}` |
| `design(request, signal)`，review 为 true | 返回 `{passed: boolean, feedback: string, visual: boolean}` |

`StudioFiles` 是 `{index: string, draw: string, fields: string}`。模型输出对象本身，适配器将它放入 `files`。自有服务可从 `qb-scada/ai` 导入 `componentPrompt`。请求包含 modelId、prompt、motion 及可选的 reference、referenceFeatures、previous、feedback、preview 和 report。previous 为上轮三文件 JSON 字符串。透传 AbortSignal 使用户能取消。老服务仍可返回带 `g.component` 注册头的 `{program, visual}`，此时使用模板默认联动。旧版 v1/v2 图层 JSON 仍能导入。

## 独立渲染

在浏览器中，设计器会自动执行渲染。也可脱离 Vue 组件直接调用同一入口。将示例中的 `newFiles('loopPump')` 换为模型返回的三个字符串组成的对象即可。

```ts
import { newFiles, renderComponent } from 'qb-scada/preview'

const files = newFiles('loopPump')
const { node, preview, report } = await renderComponent(files)
document.querySelector('img')!.src = preview
```

`node` 可保存至个人库，`preview` 是 PNG 数据 URL，`report` 是模拟联动、像素变化和颜色采样报告。校验失败会抛出异常，供调用端修正后重新渲染。

Node 服务安装 `playwright` 和 Chromium 后可复用浏览器实例。每次调用在独立上下文加载包内渲染器，无需启动工作台。服务端已经收到设计器提供的 preview 和 report 时可直接用于模型复核，无需重复渲染。

```js
import { chromium } from 'playwright'
import { renderInBrowser } from 'qb-scada/preview/node'

const browser = await chromium.launch()
try {
  const { preview, report } = await renderInBrowser(browser, files)
  // 向视觉模型传入 preview，并把 report 与三份源码作为文字上下文。
} finally {
  await browser.close()
}
```

## 外部 AI 工具

向工具提供 [scada-component](../skills/scada-component/SKILL.md) 整个目录。在仓库根目录构建一次组件库，再用工具生成的三文件 JSON 或源码目录截图。

```sh
pnpm build:lib
pnpm exec playwright install chromium
node skills/scada-component/scripts/render.mjs pump.scada-component.json pump.png
node skills/scada-component/scripts/render.mjs ./pump pump.png
```

两条渲染命令任选一条。可设置 `SCADA_CHROMIUM_PATH` 使用已有 Chromium。命令会写入指定 PNG 文件，并在标准输出返回截图路径和检测报告。让工具打开图片复核并修改脚本，再将源码 JSON 导入工作台。运行 `pnpm test:preview` 可验证浏览器生成、离线渲染和源码往返，测试使用模拟模型。
