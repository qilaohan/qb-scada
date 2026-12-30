<script setup lang="ts">
import type { LibraryItem } from './library'
import type { StudioFiles } from './studio'
import type { SymbolPen } from '../scene/scene'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watchEffect } from 'vue'
import { Close, Download, Plus, Search, View, EditPen } from '@element-plus/icons-vue'
import CodeMirror from 'codemirror'
import './codemirror'
import { strToU8, zipSync } from 'fflate'
import { buildItem, newFiles, personalFiles, tabs } from './studio'
import { profiles } from './componentSpec.js'
import { draw, aliases, groups, thumbnail } from '../devices/symbols.js'
import { components, simulate } from '../devices/components.js'
import { makeNode, isKind } from '../scene/scene'
import { createReader, defaultLinks, kindOf } from '../automation/automation'

const props = defineProps<{
  items: LibraryItem[]
  presets: SymbolPen[]
  insert: (item: LibraryItem) => Promise<boolean>
  disabled: boolean
}>()
const emit = defineEmits<{ close: [] }>()
type Tab = keyof StudioFiles
type Profile = keyof typeof profiles
type Entry = { id: string; label: string; type: string; group: string; item?: LibraryItem }
// 源码只随设计器异步加载，读取真实文件文本，避免压缩后丢失名称和注释。
const sources = import.meta.glob<string>('../devices/*/*/*.js', {
  query: '?raw',
  import: 'default',
  eager: true
})
const directories = new Map(
  Object.keys(sources)
    .filter((path) => path.endsWith('/index.js'))
    .map((path) => [path.split('/').at(-2)!, path.slice(0, -8)])
)
const box = ref<HTMLDialogElement>()
const editorHost = ref<HTMLElement>()
const view3 = ref<HTMLCanvasElement>(),
  view2 = ref<HTMLCanvasElement>()
const search = ref(''),
  group = ref('全部分类'),
  tab = ref<Tab>('draw')
const current = ref('wallAc'),
  editable = ref(false),
  dirty = ref(false)
const profile = ref<Profile>('loopPump')
const files = shallowRef<StudioFiles>(newFiles('loopPump'))
const model = shallowRef<LibraryItem>()
const busy = ref(false),
  saving = ref(false),
  error = ref(''),
  active = ref(true),
  help = ref(false)
const sample = ref(''),
  testing = ref(false)
let editor: CodeMirror.Editor
let docs: Record<Tab, CodeMirror.Doc>
let timer: number | undefined, controller: AbortController | undefined
const library = computed<Entry[]>(() => {
  const entries = (items: LibraryItem[], category: string) =>
    items.map((item) => ({
      id: category + item.id,
      label: item.name || components[item.type!].label,
      type: item.type!,
      group: category,
      item
    }))
  return [
    ...entries(props.items, '我的组件'),
    ...entries(props.presets, '扩展组件'),
    ...groups.flatMap(([title, keys]) =>
      keys
        .split(' ')
        .map((type) => ({ id: type, label: components[type].label, type, group: title }))
    )
  ]
})
const found = computed(() =>
  library.value.filter(
    (e) =>
      (group.value === '全部分类' || group.value === e.group) &&
      [e.label, e.type, e.group, Reflect.get(aliases, e.type)]
        .join(' ')
        .toLowerCase()
        .includes(search.value.trim().toLowerCase())
  )
)
const selected = computed(() => library.value.find((e) => e.id === current.value))
const folder = computed(() =>
  editable.value
    ? '个人草稿 / '
    : directories.get(selected.value?.type || '')?.replace(/^\.\.\//, '')
)
const valid = computed(() => !error.value && !busy.value && !saving.value && !!model.value)
const registered = computed(() => components[model.value?.type || 'loopPump'])
const hint = computed(
  () =>
    ({
      index:
        'export default 后填写 JSON 对象。name 为组件名称，width / height 为 80–480 的整数，tint 为六位颜色值，profile 选择行为模板。',
      draw: '坐标范围 0–100。使用 g.box、cube、cylinder、vent、disc、barrel、pipe、flange、bolt、gradient、shadow。参数为 x, y, 宽, 高, 材质。材质可选 theme、dark、light、steel、accent 或六位颜色。至少包含 theme 和对应的动态图层。支持常量、四则运算和有限 for 循环。',
      fields:
        'export default 后填写 JSON 对象。键为效果名，path 为属性路径，period 为动效周期（秒）。按需设置 enabled、min、max、start、end 或 rows 等联动配置。可在右侧输入模拟报文验证。'
    })[tab.value]
)

function cancelBuild() {
  window.clearTimeout(timer)
  controller?.abort()
  busy.value = false
}
async function validate() {
  cancelBuild()
  const request = new AbortController()
  controller = request
  busy.value = true
  error.value = ''
  try {
    const next = await buildItem(files.value, request.signal)
    if (!request.signal.aborted) model.value = next
  } catch (e) {
    if (!request.signal.aborted) error.value = e instanceof Error ? e.message : '组件校验失败'
  } finally {
    if (!request.signal.aborted) busy.value = false
  }
}
function changeTab(key: Tab) {
  tab.value = key
  editor.swapDoc(docs[key])
  editor.refresh()
}
function load(next: StudioFiles, edit: boolean) {
  cancelBuild()
  editable.value = edit
  files.value = next
  dirty.value = false
  sample.value = ''
  testing.value = false
  error.value = ''
  help.value = false
  editor.setOption('readOnly', !edit)
  docs = {
    index: new CodeMirror.Doc(next.index, 'javascript'),
    draw: new CodeMirror.Doc(next.draw, 'javascript'),
    fields: new CodeMirror.Doc(next.fields, 'javascript')
  }
  changeTab('draw')
}
function leave() {
  return !saving.value && (!dirty.value || confirm('当前组件有未保存的修改，确定放弃吗？'))
}
function choose(e: Entry) {
  if (!isKind(e.type) || !leave()) return
  current.value = e.id
  const node = e.item || makeNode(e.type, 0, 0)
  model.value = node
  if (node.component) {
    profile.value = node.type as Profile
    load(personalFiles(node), true)
    void validate()
  } else {
    const dir = directories.get(e.type)
    load(
      {
        index: sources[dir + 'index.js'],
        draw: sources[dir + 'draw.js'],
        fields: sources[dir + 'fields.js']
      },
      false
    )
  }
}
function create() {
  if (!leave()) return
  current.value = ''
  model.value = undefined
  load(newFiles(profile.value), true)
  dirty.value = true
  void validate()
}
function close() {
  if (leave()) emit('close')
}
async function save() {
  if (!valid.value || !editable.value || props.disabled) return
  saving.value = true
  editor.setOption('readOnly', true)
  try {
    if (await props.insert(model.value!)) emit('close')
    else error.value = '保存失败，请导出源码后重新加载组件库。'
  } catch {
    error.value = '无法添加组件，请查看个人组件库的保存状态。'
  } finally {
    saving.value = false
    editor.setOption('readOnly', false)
  }
}
function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(blob)
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
function exportFiles() {
  const content = Object.fromEntries(
    Object.entries(files.value).map(([k, v]) => [k + '.js', strToU8(v)])
  )
  const bytes = zipSync(content)
  download(
    new Blob([new Uint8Array(bytes)], { type: 'application/zip' }),
    (model.value?.name || '组件') + '.zip'
  )
}
function png(flat: boolean) {
  const name = (model.value?.name || '组件') + (flat ? '-2D' : '-2.5D') + '.png'
  const canvas = flat ? view2.value : view3.value
  canvas?.toBlob((b) => {
    if (b) download(b, name)
  })
}

const preview = computed(() => {
  const p = model.value
  if (!p) return
  const type = p.type!
  const def = components[type]
  const links = p.linkages ?? defaultLinks(type)
  const data = simulate({ type, id: 'demo' }, 0)
  const properties: Record<string, unknown> = data.properties
  // 设定两组可重复的示例值，再通过实际映射读取，保持预览与图纸的联动语义一致。
  for (const [key, field] of Object.entries(def.fields)) {
    if (!Object.hasOwn(data.properties, key)) continue
    if (field.type === 'boolean') properties[key] = active.value
    if (field.type === 'number')
      properties[key] = Number(
        (field.min + (field.max - field.min) * (active.value ? 0.78 : 0.18)).toFixed(field.digits)
      )
  }
  if (def.fields.mode?.type === 'string' && def.fields.mode.values.includes('制冷'))
    data.properties.mode = '制冷'
  data.online = active.value
  let msg = data
  if (testing.value) {
    try {
      msg = JSON.parse(sample.value)
    } catch {
      return { error: '模拟报文不是有效的 JSON' }
    }
  }
  const { state, stale } = createReader({ linkages: links }, 1000, (s) => s)(msg, 0)
  return { p, state, stale, links, example: data }
})
function test() {
  if (!testing.value && !sample.value)
    sample.value = JSON.stringify(preview.value?.example, null, 2)
  testing.value = !testing.value
}
watchEffect((cleanup) => {
  const frame = preview.value,
    targets = [view3.value, view2.value]
  if (!frame?.p || !frame.state) return
  const { p, state, links } = frame
  const motions = links.filter((r) => r.enabled && state[r.key] && kindOf(r.key) === 'motion')
  const paint = () => {
    const phases: Record<string, number> = {}
    for (const r of motions) {
      const rate = r.key === 'spin' ? Number(state.speed ?? 1) : 1
      const pos = (((performance.now() / 1000) * rate) / r.period) % 1
      phases[r.key] = r.reverse ? 1 - pos : pos
    }
    for (const [i, canvas] of targets.entries()) {
      if (!canvas) continue
      const ctx = canvas.getContext('2d')!
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const w = p.width!,
        h = p.height!
      const scale = Math.min((canvas.width - 54) / w, (canvas.height - 30) / h)
      ctx.save()
      ctx.translate((canvas.width - w * scale) / 2, (canvas.height - h * scale) / 2)
      ctx.scale(scale, scale)
      draw(ctx, {
        ...p,
        x: 0,
        y: 0,
        flat: i === 1,
        hideName: true,
        name: p.type === 'label' ? 'Aa' : '',
        live: state.value,
        deviceState: state,
        phases
      })
      ctx.restore()
    }
  }
  paint()
  if (motions.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const id = window.setInterval(() => {
      if (!document.hidden) paint()
    }, 80)
    cleanup(() => window.clearInterval(id))
  }
})
onMounted(() => {
  box.value!.showModal()
  editor = CodeMirror(editorHost.value!, {
    lineNumbers: true,
    lineWrapping: true,
    indentUnit: 2,
    tabSize: 2,
    theme: 'material-palenight',
    mode: 'javascript',
    readOnly: true
  })
  editor.on('change', (cm, change) => {
    if (!editable.value || saving.value || change.origin === 'setValue') return
    files.value = { ...files.value, [tab.value]: cm.getValue() }
    dirty.value = true
    cancelBuild()
    busy.value = true
    error.value = ''
    timer = window.setTimeout(validate, 400)
  })
  choose(selected.value!)
  box.value!.querySelector('.entries [aria-pressed="true"]')?.scrollIntoView({ block: 'center' })
})
onBeforeUnmount(() => {
  cancelBuild()
  box.value?.close()
})
</script>
<template>
  <dialog ref="box" class="studio" aria-label="组件设计器" @cancel.prevent="close" @keydown.stop>
    <div class="toolbar">
      <b><EditPen />组件设计器</b>
      <div class="studio-actions">
        <span class="template-label">新建模板</span>
        <select v-model="profile" aria-label="新建行为模板" :disabled="saving">
          <option v-for="(effect, key) in profiles" :key="key" :value="key">
            {{ components[key].label }} · {{ effect }}
          </option>
        </select>
        <button class="primary" :disabled="saving" @click="create"><Plus />新建组件</button>
        <button class="scada-secondary" @click="exportFiles"><Download />导出源码</button>
        <button title="关闭组件设计器" aria-label="关闭组件设计器" @click="close"><Close /></button>
      </div>
    </div>
    <div class="workspace">
      <div class="catalogue">
        <div class="filters">
          <label
            ><Search /><input
              v-model="search"
              aria-label="查找组件"
              placeholder="名称、别名或类型"
              type="search"
          /></label>
          <select v-model="group" aria-label="筛选分类">
            <option>全部分类</option>
            <option>我的组件</option>
            <option v-if="presets.length">扩展组件</option>
            <option v-for="[title] in groups" :key="title">{{ title }}</option>
          </select>
        </div>
        <div class="entries">
          <button
            v-for="item in found"
            :key="item.id"
            :aria-pressed="item.id === current"
            :disabled="saving"
            @click="choose(item)"
          >
            <canvas
              :ref="(el) => el && thumbnail(el, item.type, false, item.item?.component)"
            ></canvas>
            <span
              >{{ item.label }}<small>{{ item.group }}</small></span
            >
          </button>
          <p v-if="!found.length">没有匹配的组件</p>
        </div>
        <div class="count">{{ found.length }} 个组件</div>
      </div>
      <div class="source-pane">
        <div class="path">
          <span
            >{{ folder }}<strong>{{ tab }}.js</strong></span
          >
          <button @click="help = !help" :aria-expanded="help">
            {{ help ? '收起说明' : '编写说明' }}
          </button>
        </div>
        <nav>
          <button
            v-for="(label, key) in tabs"
            :key="key"
            :aria-pressed="tab === key"
            @click="changeTab(key)"
          >
            {{ label }}<small>{{ key }}.js</small>
          </button>
        </nav>
        <div v-if="help && !editable" class="manual">
          内置组件由项目构建。index.js 声明设备类型、分类、宽高和绘图方式，draw.js
          接收引擎提供的画布、材质和投影工具，fields.js
          定义属性、效果映射和默认联动。导出源码会打包当前目录的这三个文件，公共依赖由项目提供。
        </div>
        <div v-else-if="help" class="manual">
          {{ hint }}
          <p v-if="tab === 'index'">
            {{
              Object.entries(profiles)
                .map(([k, v]) => k + ' → ' + v)
                .join(' · ')
            }}
          </p>
          <p v-else-if="tab === 'draw'">
            例如 g.cube(10, 15, 80, 70, 'theme')。动态图层按模板选择
            rotor、level、valve、dial、alarm、switch 或 heat。
          </p>
          <p v-else>
            专属效果 {{ Object.keys(registered.special).join('、') || '无' }}。通用效果
            {{ registered.common.join('、') }}。
          </p>
        </div>
        <div class="editor" ref="editorHost"></div>
        <div class="footnote" role="status" :class="{ bad: error }">
          <template v-if="!editable"
            >系统源码只读。选择顶部行为模板，点击「新建组件」开始创作。</template
          >
          <template v-else>{{
            busy ? '正在校验…' : error || '校验通过 · 保存为独立副本，不覆盖原组件。'
          }}</template>
        </div>
      </div>
      <div class="views">
        <div class="preview-line">
          <b><View />双视图预览</b>
          <button v-if="!testing" class="state" :aria-pressed="active" @click="active = !active">
            {{ active ? '运行' : '停止' }}
          </button>
          <button class="scada-secondary" @click="test">
            {{ testing ? '关闭报文' : '模拟报文' }}
          </button>
        </div>
        <div class="device-name">
          {{ model?.name || '新组件' }}
          <small v-if="model">{{ model.width }} × {{ model.height }}</small>
        </div>
        <div v-if="testing" class="report">
          <textarea
            aria-label="模拟报文"
            v-model="sample"
            spellcheck="false"
            maxlength="65536"
          ></textarea>
          <span class="bad" v-if="preview?.error">{{ preview.error }}</span>
        </div>
        <div class="previews">
          <figure>
            <figcaption>
              2.5D 立体<button title="下载立体 PNG" @click="png(false)"><Download />PNG</button>
            </figcaption>
            <canvas ref="view3" width="640" height="370"></canvas>
          </figure>
          <figure>
            <figcaption>
              2D 平面<button title="下载平面 PNG" @click="png(true)"><Download />PNG</button>
            </figcaption>
            <canvas ref="view2" width="640" height="370"></canvas>
          </figure>
        </div>
        <div class="summary">
          <span v-if="busy || error || preview?.error">预览保留上次有效画面</span>
          <span v-else-if="preview?.stale" class="bad"
            >{{ preview.stale }} 个点位未匹配，请检查模拟报文</span
          >
          <span v-else
            >{{ preview?.links?.length || 0 }} 项联动 ·
            {{ editable ? '自定义图层' : '内置绘图' }}</span
          >
          <button v-if="editable" class="primary" :disabled="disabled || !valid" @click="save">
            {{ saving ? '正在保存…' : '保存到我的组件并添加' }}
          </button>
          <small v-if="disabled && editable">个人组件库未就绪，请先导出源码。</small>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.studio {
  width: min(1460px, 96vw);
  height: min(900px, 92dvh);
  max-width: none;
  max-height: none;
  padding: 0;
  margin: auto;
  overflow: hidden;
  font:
    13px/1.55 'Segoe UI',
    'Microsoft YaHei',
    sans-serif;
  color: var(--ink);
  background: var(--bg);
  border: 1px solid var(--edge);
  border-radius: 12px;
  box-shadow: 0 18px 62px #0d203842;
}

.studio[open] {
  display: flex;
  flex-direction: column;
}

.studio::backdrop {
  background: #11264265;
}

.toolbar,
.studio-actions,
.path,
.preview-line,
.studio b,
figcaption,
.device-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.toolbar,
.path,
.preview-line,
figcaption,
.device-name {
  justify-content: space-between;
}

.toolbar {
  padding: 12px 16px;
  border-bottom: 1px solid var(--edge);
}

.toolbar b {
  font-size: 17px;
}

.studio b svg {
  width: 19px;
  height: 19px;
  color: var(--accent);
}

.studio select,
.filters label,
.report textarea {
  padding: 6px 9px;
  color: var(--ink);
  background: var(--bg);
  border: 1px solid var(--edge);
  border-radius: 6px;
}

.studio select {
  max-width: 210px;
}

.studio .studio-actions select {
  width: auto;
}

.template-label {
  font-size: 12px;
  color: var(--sub);
  white-space: nowrap;
}

.studio .filters label input {
  height: 22px;
  padding: 0;
  background: transparent;
  border: none;
}

.studio .filters label:focus-within {
  border-color: var(--accent);
}

.studio .filters label input:focus {
  outline: 0;
}

.studio .studio-actions button {
  padding: 7px 12px;
}

.workspace {
  display: grid;
  grid-template-columns: 220px minmax(300px, 1fr) minmax(300px, 28%);
  min-height: 0;
  flex: 1;
}

.catalogue,
.source-pane,
.views {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.catalogue {
  border-right: 1px solid var(--edge);
}

.filters {
  display: grid;
  padding: 12px;
  gap: 8px;
}

.filters input,
.filters select {
  width: 100%;
}

.filters svg {
  width: 16px;
  flex: none;
  color: var(--muted);
}

.entries {
  padding: 0 8px;
  overflow: auto;
  flex: 1;
}

.entries button {
  width: 100%;
  padding: 6px 10px;
  line-height: 1.6;
  text-align: left;
  justify-content: flex-start;
  gap: 10px;
}

.entries span {
  overflow: hidden;
  text-overflow: ellipsis;
}

.entries canvas {
  width: 52px;
  flex: none;
}

.studio small {
  display: block;
  font-size: 11px;
  color: var(--muted);
}

.entries [aria-pressed='true'],
.state[aria-pressed='true'] {
  color: var(--accent);
  background: var(--tint);
}

.count,
.footnote,
.manual,
.summary {
  padding: 10px 14px;
  font-size: 12px;
  color: var(--sub);
  border-top: 1px solid var(--edge);
  overflow-wrap: anywhere;
}

.path {
  padding: 6px 12px;
  font:
    12px Consolas,
    monospace;
  color: var(--sub);
  overflow-wrap: anywhere;
}

.path button {
  font-family: inherit;
  color: var(--accent);
}

.studio nav {
  display: flex;
  background: var(--soft);
  border-top: 1px solid var(--edge);
}

.studio nav button {
  border-right: 1px solid var(--edge);
  border-radius: 0;
  flex-direction: column;
  gap: 0;
  flex: 1;
}

.studio nav [aria-pressed='true'] {
  font-weight: 600;
  color: var(--accent);
  background: var(--bg);
  box-shadow: inset 0 -2px var(--accent);
}

.manual {
  max-height: 28%;
  overflow: auto;
}

.manual p {
  margin: 4px 0 0;
}

.editor {
  flex: 1;
  min-height: 0;
  background: #292d3e;
}

.editor :deep(.CodeMirror) {
  height: 100%;
  font:
    14px/1.75 Consolas,
    'Microsoft YaHei',
    monospace;
}

.editor :deep(.CodeMirror-lines) {
  padding: 14px 0;
}

.editor :deep(.CodeMirror textarea) {
  width: 1px;
}

.views {
  background: var(--soft);
  border-left: 1px solid var(--edge);
}

.preview-line {
  padding: 12px;
  background: var(--bg);
  border-bottom: 1px solid var(--edge);
}

.preview-line b {
  margin-right: auto;
}

.studio .state {
  border: 1px solid var(--edge);
}

.studio .state::before {
  width: 7px;
  height: 7px;
  background: var(--muted);
  border-radius: 50%;
  content: '';
}

.studio .state[aria-pressed='true']::before {
  background: #0ca780;
}

.device-name {
  padding: 12px 14px;
  flex-wrap: wrap;
  overflow-wrap: anywhere;
  font-weight: 600;
}

.previews {
  display: grid;
  min-height: 0;
  padding: 0 12px 12px;
  overflow: auto;
  grid-template-rows: repeat(2, minmax(130px, 1fr));
  gap: 12px;
  flex: 1;
}

figure {
  display: flex;
  margin: 0;
  background-color: var(--bg);
  background-image: radial-gradient(var(--edge) 0.9px, transparent 1px);
  background-size: 16px 16px;
  border: 1px solid var(--edge);
  border-radius: 8px;
  flex-direction: column;
}

figcaption {
  padding: 6px 6px 0 12px;
  font-size: 12px;
  font-weight: 600;
}

figcaption button {
  color: var(--sub);
}

figure canvas {
  object-fit: contain;
  width: 100%;
  min-height: 0;
  flex: 1;
}

.report {
  padding: 0 12px 8px;
}

.report textarea {
  width: 100%;
  height: 110px;
  font:
    12px/1.4 Consolas,
    monospace;
  resize: vertical;
}

.summary {
  display: grid;
  gap: 8px;
  background: var(--bg);
}

.summary .primary {
  height: 36px;
}

.studio .bad {
  color: var(--el-color-danger, #ce4238);
}

@media (width <= 960px) {
  .workspace {
    grid-template-columns: 170px minmax(280px, 1fr) 265px;
  }

  .preview-line {
    gap: 3px;
    padding: 8px;
  }

  .entries canvas {
    width: 32px;
  }
}

@media (width <= 770px) {
  .studio[open] {
    overflow: auto;
  }

  .toolbar,
  .studio-actions {
    flex-wrap: wrap;
  }

  .workspace {
    display: flex;
    flex-direction: column;
    flex: none;
  }

  .catalogue {
    height: 190px;
  }

  .filters {
    grid-template-columns: 1fr 1fr;
  }

  .count {
    display: none;
  }

  .source-pane,
  .views {
    height: 530px;
  }
}
</style>
