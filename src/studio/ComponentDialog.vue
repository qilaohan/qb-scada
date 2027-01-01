<script setup lang="ts">
import type { DesignModel } from '../ai-types'
import type { LibraryItem } from './library'
import type { DesignApi } from './design'
import { computed, ref, shallowRef, onBeforeUnmount, watchEffect } from 'vue'
import { customNode } from '../scene/scene'
import { designComponent, referenceImage } from './design'
import { effectOf, motions, paint, renderComponent } from './preview'
import { exportSource, download } from './exportSource'
import { sampleFrame } from './frame'

const props = defineProps<{
  generate?: DesignApi
  insert: (node: LibraryItem) => Promise<boolean>
}>()
const box = ref<HTMLDialogElement>(),
  file = ref<HTMLInputElement>(),
  image = ref<HTMLInputElement>()
const prompt = ref(''),
  motion = ref(''),
  error = ref(''),
  status = ref(''),
  review = ref('')
const models = ref<DesignModel[]>([]),
  modelId = ref<number>()
const selected = computed(() => models.value.find((m) => m.id === modelId.value))
const reference = shallowRef<Awaited<ReturnType<typeof referenceImage>>>()
const preview = shallowRef<LibraryItem>()
const sheet = ref('')
const canvas = ref<HTMLCanvasElement>(),
  flat = ref(false),
  active = ref(true),
  opened = ref(false)
const busy = computed(() => !!status.value)
const warning = ref(false)
let ticket = 0,
  opening = 0
let controller: AbortController | undefined
const demo = customNode({
  format: 'scada-component/v2',
  name: '卧式泵',
  profile: 'loopPump',
  width: 260,
  height: 166,
  layers: [
    ['shadow', 6, 82, 88, 11, 'dark'],
    ['cube', 8, 76, 84, 10, 'steel'],
    ['box', 16, 65, 12, 11, 'dark'],
    ['box', 65, 65, 12, 11, 'dark'],
    ['barrel', 10, 29, 46, 43, 'theme'],
    ['box', 22, 17, 18, 10, 'steel'],
    ...Array.from({ length: 7 }, (_, i) => ['box', 16 + i * 4, 31, 1.5, 39, 'dark']),
    ['cylinder', 64, 12, 14, 25, 'theme'],
    ['box', 60, 8, 22, 6, 'steel'],
    ['disc', 47, 25, 46, 52, 'theme'],
    ['rotor', 52, 30, 36, 42, 'dark']
  ]
})
const stateLabel = computed(
  () =>
    ({
      rotor: ['启动叶轮', '停止叶轮'],
      level: ['高液位', '低液位'],
      dial: ['高压力', '低压力'],
      valve: ['开至 78%', '关至 18%'],
      switch: ['开启', '关闭'],
      alarm: ['模拟堵塞', '解除堵塞'],
      heat: ['开始换热', '停止换热']
    })[effectOf(preview.value || demo)][Number(active.value)]
)
watchEffect((cleanup) => {
  const target = canvas.value,
    node = preview.value || demo,
    mode = flat.value,
    running = active.value
  if (!opened.value || !target) return
  let timer: number | undefined
  const frame = sampleFrame(node, running)
  const update = () => paint(target, frame, mode, performance.now() / 1000)
  update()
  if (frame.motions.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    timer = window.setInterval(() => {
      if (!document.hidden) update()
    }, 50)
  cleanup(() => window.clearInterval(timer))
})
function cancel() {
  ticket++
  controller?.abort()
  controller = undefined
  status.value = ''
}
function clear() {
  cancel()
  opening++
  opened.value = false
  reference.value = preview.value = undefined
  sheet.value = ''
  error.value = prompt.value = motion.value = review.value = ''
  flat.value = warning.value = false
  active.value = true
}
async function open() {
  box.value?.showModal()
  opened.value = true
  if (!props.generate) return
  const id = ++opening
  models.value = []
  try {
    const list = await props.generate.models()
    if (id !== opening) return
    models.value = list
    modelId.value = (list.find((m) => m.vision) ?? list[0])?.id
    if (!list.length) error.value = '请先在 AI 模块启用对话模型'
  } catch {
    if (id === opening) error.value = '模型列表加载失败，仍可导入组件'
  }
}
async function run(title: string, task: (id: number) => Promise<void>) {
  const id = ++ticket
  status.value = title
  error.value = ''
  try {
    await task(id)
  } catch (e) {
    if (id === ticket)
      error.value = e instanceof Error ? e.message : '处理失败，请检查网络、权限或模型配置'
  } finally {
    if (id === ticket) {
      status.value = ''
      controller = undefined
    }
  }
}
function upload() {
  const input = image.value!,
    picked = input.files?.[0]
  input.value = ''
  if (!picked) return
  run('处理参考图', async (id) => {
    const result = await referenceImage(picked)
    if (id === ticket) reference.value = result
  })
}
function create() {
  if (!props.generate || !selected.value || busy.value) return
  const model = selected.value
  controller = new AbortController()
  const signal = controller.signal
  run('准备绘制', async (id) => {
    const result = await designComponent(
      props.generate!,
      model,
      { prompt: prompt.value, motion: motion.value },
      reference.value,
      signal,
      (message) => {
        if (id === ticket) status.value = message
      }
    )
    if (id !== ticket) return
    preview.value = result.node
    sheet.value = result.preview
    warning.value = !result.passed
    review.value =
      props.generate?.review === false
        ? result.feedback || ''
        : '第 ' +
          result.attempt +
          ' 轮 · ' +
          (result.visual ? '视觉验收' : '程序复核') +
          (result.passed ? '通过' : '未通过，请人工确认') +
          '。' +
          result.feedback
  })
}
function load() {
  const input = file.value!,
    picked = input.files?.[0]
  input.value = ''
  if (!picked) return
  run('导入组件', async (id) => {
    if (picked.size > 320 * 1024) throw Error('组件文件上限为 320 KB')
    const data = JSON.parse(await picked.text())
    if (id !== ticket) return
    if (data?.format) {
      preview.value = customNode(data)
      sheet.value = ''
    } else {
      controller = new AbortController()
      const result = await renderComponent(data, controller.signal)
      if (id !== ticket) return
      preview.value = result.node
      sheet.value = result.preview
    }
    review.value = '已从本地导入'
    warning.value = false
  })
}
async function add() {
  if (!preview.value || busy.value) return
  const id = ++ticket
  status.value = '正在保存'
  try {
    const added = await props.insert(preview.value)
    if (id !== ticket) return
    if (added) box.value?.close()
    else error.value = '组件未保存，请先导出组件，再重新加载我的组件。'
  } catch {
    if (id === ticket) error.value = '保存失败，请重试或导出组件'
  } finally {
    if (id === ticket) status.value = ''
  }
}
function exportJSON() {
  const node = preview.value!
  download(
    new Blob([JSON.stringify(node.studio ?? node.component, null, 2)], {
      type: 'application/json'
    }),
    node.name + '.scada-component.json'
  )
}
onBeforeUnmount(clear)
defineExpose({ open })
</script>
<template>
  <dialog ref="box" class="source-dialog component-dialog" aria-label="创建设备组件" @close="clear">
    <div class="source-head">
      <h2>创建设备组件</h2>
      <div class="row">
        <button class="scada-secondary" :disabled="busy" @click="file?.click()">
          导入组件 JSON
        </button>
        <input ref="file" hidden type="file" accept=".json" @change="load" />
        <button aria-label="关闭" @click="box?.close()">关闭</button>
      </div>
    </div>
    <div class="columns" :class="{ single: !generate }">
      <div v-if="generate" class="inputs">
        <label for="design-model">生成模型</label>
        <select id="design-model" v-model="modelId" :disabled="busy">
          <option v-for="m in models" :key="m.id" :value="m.id">
            {{ m.name }} · {{ m.vision ? '支持识图' : '文本' }}
          </option>
        </select>
        <label for="component-request">设备描述</label>
        <textarea
          id="component-request"
          rows="3"
          maxlength="1500"
          v-model.trim="prompt"
          :disabled="busy"
          placeholder="如卧式增压泵，蓝色电机、银色底座，顶部有出水法兰"
        ></textarea>
        <label for="device-photo">设备参考图 <span>可选</span></label>
        <input
          id="device-photo"
          ref="image"
          hidden
          type="file"
          accept="image/png,image/jpeg,image/webp"
          @change="upload"
          :disabled="busy"
        />
        <div class="upload">
          <img v-if="reference" :src="reference.url" alt="设备参考图" />
          <button class="scada-secondary" :disabled="busy" @click="image?.click()">
            {{ reference ? '更换图片' : '选择设备图片' }}
          </button>
          <button v-if="reference" :disabled="busy" @click="reference = undefined">移除</button>
          <span v-else>JPG / PNG / WebP · 8 MB</span>
        </div>
        <label for="device-motion">动效说明 <span>可选，留空自动匹配</span></label>
        <input
          id="device-motion"
          v-model.trim="motion"
          :disabled="busy"
          maxlength="300"
          placeholder="如运行时双叶轮同步旋转，停机时静止"
        />
        <p>
          {{
            selected?.vision
              ? '参考图会发给所选模型，启用 AI 复核时还会发送双视图截图。'
              : '文本模型仅接收图片的轮廓与配色采样，按程序和检测报告复核。'
          }}请勿提供敏感资料。
        </p>
        <button v-if="busy && controller" class="scada-secondary" @click="cancel">取消生成</button>
        <button v-else class="primary" :disabled="busy || !prompt || !selected" @click="create">
          {{ preview ? '重新生成' : 'AI 生成' }}
        </button>
      </div>
      <div class="result">
        <div class="row controls">
          <strong>{{ preview?.name || '示例 · 卧式泵' }}</strong>
          <button
            v-for="mode in [false, true]"
            :key="String(mode)"
            :aria-pressed="flat === mode"
            @click="flat = mode"
          >
            {{ mode ? '2D 平面' : '2.5D 立体' }}
          </button>
        </div>
        <div class="stage">
          <canvas ref="canvas" width="680" height="440" aria-label="设备动效预览"></canvas>
          <div role="status" v-if="status">{{ status }}…</div>
        </div>
        <div class="row controls">
          <span>{{ motions[effectOf(preview || demo)] }}</span>
          <button :aria-pressed="active" @click="active = !active">{{ stateLabel }}</button>
        </div>
        <p :class="{ attention: warning }">
          {{
            review ||
            (generate
              ? 'AI 将生成注册、绘图和属性联动三个文件，可在组件设计器中继续编辑。'
              : '导入三份源码组成的 JSON 或 v1/v2 组件后，可在此预览并放置。')
          }}
        </p>
        <div class="row actions" v-if="preview">
          <button class="scada-secondary" @click="exportJSON">导出组件 JSON</button>
          <button
            v-if="preview.studio"
            class="scada-secondary"
            @click="exportSource(preview.studio, preview.name)"
          >
            源码 ZIP
          </button>
          <a v-if="sheet" :href="sheet" :download="preview.name + '-复核.png'">复核截图</a>
          <button class="primary" :disabled="busy" @click="add">
            {{ warning ? '确认使用并放置' : '加入我的组件并放置' }}
          </button>
        </div>
      </div>
    </div>
    <p role="alert" v-if="error">{{ error }}</p>
  </dialog>
</template>
<style scoped>
.source-dialog.component-dialog {
  width: min(910px, 95vw);
}
.columns {
  display: grid;
  grid-template-columns: minmax(0, 0.87fr) minmax(0, 1.13fr);
  gap: 24px;
}
.columns.single {
  display: block;
}
.inputs,
.result {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.component-dialog .inputs label {
  margin: 0;
  font-weight: 600;
}
.component-dialog .inputs span {
  font-weight: 400;
  font-size: 12px;
  color: var(--sub);
}
.component-dialog .inputs :is(input:not([hidden]), select, textarea) {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--edge);
  background: var(--bg);
  font: inherit;
}
.component-dialog .inputs select {
  height: 38px;
  padding-block: 4px;
}
.component-dialog .inputs textarea {
  min-height: 76px;
}
.component-dialog p {
  margin: 0;
  line-height: 1.7;
}
.component-dialog [role='alert'] {
  margin-top: 12px;
  color: var(--el-color-danger, #bc3d37);
}
.upload {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 10px;
  border: 1px dashed var(--edge);
  border-radius: 8px;
  background: var(--soft);
}
.upload img {
  width: 68px;
  height: 56px;
  object-fit: contain;
  border-radius: 5px;
}
.stage {
  position: relative;
  display: grid;
  place-items: center;
  flex: 1;
  background-color: var(--soft);
  background-image: radial-gradient(var(--edge) 1px, transparent 1px);
  background-size: 16px 16px;
  border: 1px solid var(--edge);
  border-radius: 8px;
}
.stage canvas {
  width: 100%;
  display: block;
}
.stage [role='status'] {
  position: absolute;
  bottom: 12px;
  background: var(--bg);
  padding: 6px 12px;
  border-radius: 6px;
  color: var(--accent);
}
.controls {
  flex-wrap: wrap;
}
.controls :first-child {
  margin-right: auto;
  overflow-wrap: anywhere;
}
.controls button[aria-pressed='true'] {
  color: var(--accent);
  background: var(--tint);
}
.actions a {
  color: var(--accent);
}
.actions {
  margin-top: auto;
  flex-wrap: wrap;
}
@media (max-width: 740px) {
  .columns {
    grid-template-columns: 1fr;
  }
  .component-dialog .source-head .row {
    flex-wrap: wrap;
  }
}
</style>
