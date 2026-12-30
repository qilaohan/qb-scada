# AI 生成设备组件

模型负责生成 SCADA 绘图指令，设计器将指令展开成图层，绑定已有设备行为。生成结果可在图纸中缩放、切换视图、绑定点位、导出为组件 JSON，或加入个人组件库继续编辑。

## 通过工作台配置

1. 进入「AI 设置」，填写兼容 Chat Completions 的服务根地址，例如 `https://gateway.example.com/v1`。程序会追加 `/chat/completions`。
2. 填写个人 API Key 或使用无需密钥的本地服务。点击「测试并获取模型」会请求 `GET /models`。若网关没有该接口，手动输入模型 ID 即可。模型列表可访问只代表该接口可用。
3. 仅在模型支持 `image_url` 输入时勾选「支持图片」。启用 AI 复核后，每轮本地检测成功会增加一次模型调用。允许 1 到 3 轮绘制，包含首次生成。
4. 保存配置，进入图纸，打开「我的组件 → AI 生成 / 导入组件」。输入需求，可选参考图和动效，点击「AI 生成」。
5. 检查运行和停止状态、2D 和 2.5D 效果。确认后点击「加入我的组件并放置」。从「数据」和「联动」调整点位。

例如可以输入“画一台蓝灰色离心风机，带银色底座、圆形进气口和明显可见的叶轮”。动效填写“通电旋转，停机静止，转速跟随频率”。

![设备组件设计器](images/studio.png)

## 数据流

- 参考图支持 JPG、PNG 和 WebP，最多 8 MB、3200 万像素。浏览器将最长边缩至 800 像素以内。文本模型收到空间色彩采样，视觉模型还可接收压缩图像。复核阶段可接收双视图截图。
- 生成程序由 [受限解释器](../src/studio/drawingProgram.js) 在 Worker 中展开，校验设备类型、参数、图层和动效。非法或不可见的图形会携带反馈重试。通过本地检查、但模型复核仍不通过时需人工确认。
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
| `design(request, signal)`，review 为 false | 返回 `{program: string, visual: boolean}` |
| `design(request, signal)`，review 为 true | 返回 `{passed: boolean, feedback: string, visual: boolean}` |

自定义服务负责拼装绘图规则和模型请求。request 包含 modelId、prompt、motion 及按需传入的 reference、referenceFeatures、previous、feedback、preview 和 report。透传 AbortSignal 使用户能取消。服务端可在生成阶段使用 [v2 绘图规则](../skills/scada-component/drawing-v2.md)，在复核阶段检查程序和报告并返回结构化结论。兼容适配器实现见 [ai.ts](../src/ai.ts)。

## 外部工具生成

从源码仓库获取规则文件。将 [scada-component](../skills/scada-component/) 目录提供给支持 SKILL.md 的工具，可按其中的 v1 文件规范生成组件。用「我的组件 → 导入设备组件」加载导出的 JSON。设计器也接受 v2 组件文件。自定义绘图指令只能组合已有设备行为，新增行为请扩展图元和运行引擎。
