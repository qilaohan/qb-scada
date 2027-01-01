<script setup lang="ts">
import symbolModule from 'virtual:qb-symbols'
import { drafts } from '../storage'
import type { Meta2d, Pen } from '@meta2d/core'
import type { Kind, SymbolPen, Scene } from '../scene/scene'
import type { Source } from '../data/source'
import type { Reaction, Setting as FieldSetting } from '../automation/automation'
import type { SimulationSettings, Interaction } from '../runtime/runtime'
import type { LibraryApi, LibraryItem } from '../studio/library'
import { stepZoom } from './zoom'
import {
  computed,
  defineAsyncComponent,
  onMounted,
  onBeforeUnmount,
  ref,
  shallowRef,
  nextTick,
  watch
} from 'vue'
import {
  Back,
  DocumentAdd,
  Upload,
  Download,
  RefreshLeft,
  RefreshRight,
  Delete,
  Share,
  Connection,
  FolderChecked,
  EditPen,
  VideoPlay,
  Minus,
  Plus,
  FullScreen,
  Setting,
  CopyDocument,
  Star,
  QuestionFilled,
  Pointer,
  Grid,
  Files,
  Search,
  ArrowRight,
  Refresh,
  OfficeBuilding,
  WindPower,
  Close,
  Box
} from '@element-plus/icons-vue'
import { createMeta2d, Mode, AnchorMode, pointInRect, onSegment } from '@meta2d/core'
import { catalog, thumbnail, groups, aliases, portStyles } from '../devices/symbols.js'
import {
  example,
  waterExample,
  paperDefaults,
  scene,
  isKind,
  makeNode,
  geometryChanges
} from '../scene/scene'
import { defaultId, defaultSource } from '../data/source'
import { hydronicExample, ventilationExample } from '../scene/templates'
import { factoryTemplates } from '../scene/factory'
import { behavior, alarmed, hasBinding } from '../automation/behavior'
import { upgrade, defaultLinks, makeLink, newEvent } from '../automation/automation'
import { components } from '../devices/components.js'
import { run, interaction, simulationKey } from '../runtime/runtime'
import TransferDialog from '../scene/TransferDialog.vue'
import ComponentDialog from '../studio/ComponentDialog.vue'
import { lockLocal, unlockLocal, maxFile } from '../scene/vault'

import { sourceConfig } from '../data/source'
import SourceDialog from '../data/SourceDialog.vue'
import Inspector from './Inspector.vue'
import './designer.css'
import { useLibrary, systemPresets, exportPreset } from '../studio/library'

const ComponentStudio = defineAsyncComponent(() => import('../studio/ComponentStudio.vue'))
const studioOpen = ref(false)

const props = defineProps<{
  storageKey: string
  libraryApi: LibraryApi
  initial?: Scene
  revision: number
  local: boolean
  historyLoader: () => Promise<{ data: Scene; time: string }[]>
  persist: (data: Scene) => Promise<void>
  generate?: import('../ai-types').ScadaAIProvider
}>()
const saving = ref(false)
const componentDialog = ref<InstanceType<typeof ComponentDialog>>()
let changeNumber = 0
const emit = defineEmits<{ error: [error: unknown]; back: []; action: [Interaction] }>()
const tips = { 保存画面: 'Ctrl + S', 复制设备: 'Ctrl + D', 缩放画布: '滚轮', 退出预览: 'Esc' }
const library = ref('系统组件'),
  pageTab = ref('图纸'),
  structure = ref(false)
const dirty = ref(false),
  saved = ref(false),
  undoable = ref(false),
  redoable = ref(false)
const paper = ref({ ...paperDefaults }),
  detail = shallowRef<SymbolPen>(),
  reading = ref<number | null>()
const expanded = ref(['基础图形', '给排水工艺', '新风机组']),
  search = ref('')
const history = shallowRef<{ data: Scene; time: string }[]>([])
const {
  items: favorites,
  busy: libraryBusy,
  failure: libraryError,
  load: loadLibrary,
  save: saveLibrary
} = useLibrary(props.libraryApi)
const showHelp = ref(false)
const presets = computed(() =>
  systemPresets.filter(
    (p) => !search.value.trim() || ('扩展组件' + p.name).includes(search.value.trim())
  )
)
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return groups
    .map(([title, types]) => ({
      title,
      types: (types.split(' ') as Kind[]).filter((k) =>
        [title, k, catalog[k][0], Reflect.get(aliases, k)].join(' ').toLowerCase().includes(q)
      )
    }))
    .filter((g) => g.types.length)
})
function expand(s: string) {
  expanded.value = expanded.value.includes(s)
    ? expanded.value.filter((v) => v !== s)
    : [...expanded.value, s]
}
const bound = computed(() => items.value.filter(hasBinding))
const stats = computed(() => ({
  设备图元: items.value.filter((p) => p.category !== 1).length,
  管线: items.value.filter((p) => p.category === 1).length,
  已绑定: bound.value.length
}))
const alarms = ref(0)
const geometryFields = new Set(['x', 'y', 'width', 'height', 'rotate'])
const host = ref<HTMLElement>(),
  file = ref<HTMLInputElement>(),
  dialog = ref<InstanceType<typeof SourceDialog>>()
const title = ref(''),
  panel = ref(''),
  notice = ref(''),
  failure = ref('')
const transfer = ref<InstanceType<typeof TransferDialog>>()
const sources = shallowRef<Source[]>([])
const states = ref(new Map<string, string>())
const online = computed(
  () => [...states.value.values()].filter((s) => s === '模拟运行' || s === '接收中').length
)
function findSource(p: SymbolPen) {
  return sources.value.find((s) => s.id === (p.sourceId ?? defaultId))
}
function bySource(id: string) {
  return bound.value.filter((p) => (p.sourceId ?? defaultId) === id)
}
const orphaned = computed(() => bound.value.filter((p) => !findSource(p)))
function setSource(config: Source, target?: string, externalId?: string) {
  const list = [...sources.value]
  const index = list.findIndex((s) => s.id === config.id)
  if (index < 0) list.push(config)
  else list[index] = config
  sources.value = list
  if (target && engine.penMap.has(target)) {
    engine.setValue(
      { id: target, sourceId: config.id, externalId },
      { mode: Mode.Edit, record: true }
    )
    sync()
  }
  mark()
}
function removeSource(id: string) {
  if (id === defaultId || items.value.some((p) => p.sourceId === id)) return
  sources.value = sources.value.filter((s) => s.id !== id)
  mark()
}
const preview = ref(false),
  ready = ref(false),
  wiring = ref(false)
const selected = shallowRef<SymbolPen>(),
  items = shallowRef<SymbolPen[]>([])
const scale = ref(100),
  stale = ref(0)
let engine: Meta2d
const grip = shallowRef<{ left: string; top: string; transform: string }>()
let turning: { id: string; pointer: number; before: Pen[]; offset: number } | undefined
function syncGrip() {
  const p = selected.value
  if (!p || p.category === 1 || preview.value || engine.activePens.length !== 1) {
    grip.value = undefined
    return
  }
  const { x = 0, y = 0, scale = 1 } = engine.data
  grip.value = {
    left: x + (p.x! + p.width! / 2) * scale + 'px',
    top: y + (p.y! + p.height! / 2) * scale + 'px',
    transform: `translate(-50%,-50%) rotate(${p.rotate || 0}deg) translateY(-${(p.height! * scale) / 2 + 32}px)`
  }
}
function pointerAngle(e: PointerEvent) {
  const r = host.value!.getBoundingClientRect()
  return (
    (Math.atan2(
      e.clientX - r.left - parseFloat(grip.value!.left),
      r.top + parseFloat(grip.value!.top) - e.clientY
    ) *
      180) /
    Math.PI
  )
}
function beginRotate(e: PointerEvent) {
  if (e.button !== 0 || turning || !selected.value || !grip.value) return
  const id = selected.value.id!
  const angle = selected.value.rotate ?? 0
  const affected = geometryChanges(engine.penMap, id, 'rotate', angle)
  turning = {
    id,
    pointer: e.pointerId,
    before: structuredClone(affected.map((c) => engine.penMap.get(c.id!)!)),
    offset: angle - pointerAngle(e)
  }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function dragRotate(e: PointerEvent) {
  if (!turning || e.pointerId !== turning.pointer || !grip.value) return
  const step = e.shiftKey ? 15 : 1
  const angle = Math.round((pointerAngle(e) + turning.offset) / step) * step
  const changes = geometryChanges(engine.penMap, turning.id, 'rotate', angle)
  if (changes[0].rotate === selected.value?.rotate) return
  engine.setValue(changes, { mode: Mode.Edit })
  engine.active([engine.penMap.get(turning.id)!])
}
function finishRotate(cancel: boolean) {
  if (!turning) return
  const { id, before } = turning
  turning = undefined
  if (!engine.penMap.has(id)) return
  if (cancel) {
    engine.setValue(geometryChanges(engine.penMap, id, 'rotate', before[0].rotate ?? 0), {
      mode: Mode.Edit
    })
    engine.active([engine.penMap.get(id)!])
  } else if (engine.penMap.get(id)?.rotate !== before[0].rotate) recordGeometry(id, before)
  sync()
}
function recordGeometry(id: string, beforeUpdate: Pen[]) {
  // 把设备与相连管线记录为一次撤销，恢复时只选中设备。
  const update = beforeUpdate.map((p) => engine.penMap.get(p.id!)!)
  beforeUpdate.forEach((pen, i) => (pen.patchFlag = update[i].patchFlag))
  engine.pushAction({ beforeUpdate, update, activeIds: [id] })
}
let stop = () => {}
let toastTimer: number
function notify(s: string) {
  notice.value = s
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => (notice.value = ''), 2600)
}
function sync() {
  if (!ready.value) return
  scale.value = Math.round(engine.data.scale! * 100)
  if (preview.value) return
  undoable.value = engine.actionIndex >= 0
  redoable.value = engine.actionIndex < engine.actions.length - 1
  const list = [...engine.penMap.values()].sort((a, b) => b.index! - a.index!)
  const changes: Partial<SymbolPen>[] = []
  for (const p of list as SymbolPen[]) {
    if (p.category === 1) continue
    const ports = portStyles(p, engine.penMap)
    const changed =
      ports.length !== (p.portStyles?.length ?? 0) ||
      ports.some(({ anchor, color, lineWidth }, i) => {
        const old = p.portStyles?.[i]
        return old?.anchor !== anchor || old?.color !== color || old?.lineWidth !== lineWidth
      })
    if (!!p.flat !== paper.value.flat || changed) {
      changes.push({ id: p.id!, flat: paper.value.flat, portStyles: ports })
    }
  }
  if (changes.length) engine.setValue(changes, { render: true, preventEvent: true })
  items.value = list
  const current = engine.penMap.get(engine.activePens[0]?.id || '')
  selected.value = current ? { ...behavior({}, current.type!), sample: 1, ...current } : undefined
  wiring.value = !!(engine.options.anchorMode! & AnchorMode.Drawline)
  syncGrip()
}
function fit() {
  if (!ready.value) return
  if (engine.penMap.size) engine.fitView(true, 38)
  sync()
}
function showSource() {
  dialog.value?.open()
}
function applyPage() {
  if (!ready.value) return
  engine.setPageConfig({
    background: paper.value.background,
    grid: { enable: !preview.value && paper.value.grid, color: '#dce6f0', size: paper.value.step }
  })
  engine.setOptions({ alignGrid: paper.value.snap })
  sync()
}
let draftTimer: number
function flush() {
  clearTimeout(draftTimer)
  if (!dirty.value || !ready.value) return
  const fail = () => notify('草稿未写入本机，请导出备份')
  try {
    void drafts.write(props.storageKey, { ...snapshot(), baseRevision: props.revision }).catch(fail)
  } catch {
    fail()
  }
}
function mark() {
  if (!ready.value || preview.value) return
  changeNumber++
  dirty.value = true
  clearTimeout(draftTimer)
  draftTimer = window.setTimeout(flush, 750)
}
watch(title, mark, { flush: 'sync' })
watch(
  paper,
  () => {
    mark()
    applyPage()
  },
  { deep: true, flush: 'sync' }
)
async function open(data: Scene, changed = false) {
  ready.value = false
  sources.value = await Promise.all(
    (data.sources ?? [defaultSource()]).map(async (s) => {
      if (!s.sealed || s.url) return s
      try {
        const restored = sourceConfig(await unlockLocal(s.sealed, props.storageKey), true)
        if (restored.id !== s.id) throw Error()
        return { ...restored, sealed: s.sealed }
      } catch {
        notify('无法解密本机连接，请重新配置或导入加密图纸')
        return s
      }
    })
  )
  if (!host.value) return
  title.value = data.name
  paper.value = data.paper || { ...paperDefaults }
  pageTab.value = '图纸'
  structure.value = false
  const byId = new Map(data.pens.map((p) => [p.id, p]))
  for (const p of data.pens) {
    if (p.category !== 1) {
      p.flat = paper.value.flat
      p.portStyles = portStyles(p, byId)
    }
  }
  engine.open({ pens: data.pens, theme: 'light' })
  ready.value = true
  dirty.value = false
  applyPage()
  sync()
  if (changed) mark()
  requestAnimationFrame(fit)
}
function back() {
  flush()
  emit('back')
}
function escape() {
  if (detail.value) {
    detail.value = undefined
    return
  }
  if (preview.value) void toggle()
  else if (wiring.value) wire()
  else panel.value = ''
}
function shortcuts(e: KeyboardEvent) {
  if (
    e.target instanceof Element &&
    e.target !== document.body &&
    !host.value?.closest('.scada')?.contains(e.target)
  )
    return
  if (turning) {
    if (e.key === 'Escape') finishRotate(true)
    e.stopPropagation()
    return
  }
  if (e.target instanceof Element && e.target.closest('dialog')) return
  if (transfer.value?.$el?.open || dialog.value?.$el?.open || !ready.value) return
  if (e.key === 'Escape') {
    escape()
    return
  }
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return
  const key = e.key.toLowerCase()
  if (['0', '+', '=', '-'].includes(key) && !(e.target instanceof HTMLInputElement)) {
    e.preventDefault()
    e.stopImmediatePropagation()
    zoom(key === '0' ? 0 : key === '-' ? -1 : 1)
    return
  }
  if (preview.value) return
  if (key === 's') {
    e.preventDefault()
    ;(document.activeElement as HTMLElement)?.blur()
    save()
  }
  if (key === 'd' && !(e.target instanceof HTMLInputElement)) {
    e.preventDefault()
    copy()
  }
}
const simulation = new Map<string, SimulationSettings>()
const openingDialog = ref<HTMLDialogElement>(),
  opening = ref(50)
let openingKey = ''
function applyOpening() {
  if (
    !preview.value ||
    !openingKey ||
    !Number.isFinite(opening.value) ||
    opening.value < 0 ||
    opening.value > 100
  )
    return
  simulation.set(openingKey, { ...simulation.get(openingKey), opening: opening.value })
  openingDialog.value?.close()
  notify('模拟水阀开度已设为 ' + opening.value + '%')
}
function simulateControl(p: SymbolPen) {
  if (findSource(p)?.type !== '模拟数据' || p.sampleJson) {
    notify('此操作仅适用于自动模拟数据，未发送设备指令')
    return
  }
  const key = simulationKey(p)
  const current = simulation.get(key)
  if (['actionTile', 'label', 'roundRect', 'waterActuator'].includes(p.type!)) {
    const actuator = items.value.find((v) => v.type === 'waterActuator' && simulationKey(v) === key)
    opening.value = current?.opening ?? Math.round(Number(actuator?.deviceState?.opening ?? 50))
    openingKey = key
    openingDialog.value?.showModal()
  } else if (['switchTile', 'toggleIcon', 'pushButton'].includes(p.type!)) {
    const path = p.linkages?.find((r) => r.enabled && r.key === 'activeState')?.path
    if (!['$.properties.opened', '$.properties.running'].includes(path || '')) {
      notify('模拟开关仅支持 opened 或 running 属性')
      return
    }
    const field = path === '$.properties.opened' ? 'opened' : 'running'
    const active = !(current?.[field] ?? p.deviceState?.activeState)
    simulation.set(key, { ...current, [field]: active })
    notify('模拟' + p.name + (active ? '已开启' : '已关闭'))
  }
}
function fire(p: SymbolPen, when: Interaction['when'], event?: Reaction, raw?: unknown) {
  if (!preview.value) return
  if (!event) {
    for (const e of p.reactions ?? []) if (e.enabled && e.when === when) fire(p, when, e)
    return
  }
  const data = interaction(p, when, findSource(p))
  data.key = event.message
  if (event.path) {
    data.binding = event.path
    data.attributeValue = raw
  }
  if (event.action === 'simulate') {
    simulateControl(p)
  } else if (event.action === 'detail') {
    detail.value = p
    reading.value = data.value
  } else if (event.action === 'message') {
    notify(data.key || data.name + ' · ' + (data.value == null ? '无数据' : data.value + data.unit))
  } else if (event.action === 'host') {
    emit('action', data)
    host.value?.dispatchEvent(new CustomEvent('scada-action', { detail: data, bubbles: true }))
    notify('已通知宿主 · ' + (data.key || data.name))
  }
}
// 预览期间频繁重绘，Worker 回传的悬停目标可能滞后。按当前视口和图层直接拾取。
function clickPen(e: MouseEvent) {
  if (!preview.value) {
    structure.value = false
    if (pageTab.value === '结构') pageTab.value = '图纸'
    return
  }
  const rect = engine.getBoundingClientRect()
  const { x = 0, y = 0, scale = 1 } = engine.data
  const pt = { x: (e.clientX - rect.left - x) / scale, y: (e.clientY - rect.top - y) / scale }
  const pen = items.value.find((p) => {
    if (p.deviceState?.visible === false) return false
    if (p.category !== 1) return pointInRect(pt, p)
    const radius = (p.lineWidth || 5) / 2 + 4 / scale
    return p.anchors?.some(
      (a, i, anchors) => i > 0 && onSegment(pt.x, pt.y, anchors[i - 1], a, radius)
    )
  })
  if (pen) fire(pen, e.type === 'dblclick' ? 'double' : 'click')
}
let symbolURL: string | undefined
onMounted(async () => {
  try {
    createMeta2d()
    engine = document.createElement('le5le-meta2d') as Meta2d
    host.value!.append(engine)
    await engine.ready
    if (!host.value) return
    engine.setOptions({
      mode: Mode.Edit,
      panBlit: false,
      patchRegions: false,
      patchViewportCull: false,
      anchorMode: AnchorMode.Hover,
      ignoreHotkeys: ['v', 'V', 'g', 'G', 'p', 'P', 'b', 'B', 'm', 'M', 'd', 'D', 's', 'S'],
      drawingLineOptions: { color: '#308aca', lineWidth: 8 }
    })
    engine.setLineType('line')
    symbolURL = URL.createObjectURL(new Blob([symbolModule], { type: 'text/javascript' }))
    await engine.register(symbolURL)
    if (!host.value) return
    engine.on('patch', () => {
      if (!preview.value) {
        mark()
        queueMicrotask(sync)
      }
    })
    engine.on('active', () => queueMicrotask(sync))
    engine.on('scale', () => {
      scale.value = Math.round(engine.data.scale! * 100)
      syncGrip()
    })
    engine.on('translate', syncGrip)
    engine.on('resizeView', () => requestAnimationFrame(fit))
    window.addEventListener('keydown', shortcuts, true)
    window.addEventListener('pagehide', flush)
    let initial = props.initial ?? example(),
      recovered = false
    try {
      saved.value = props.revision > 0
      const draft = await drafts.read(props.storageKey)
      if (
        draft &&
        (!props.initial ||
          draft.baseRevision === props.revision ||
          confirm('本机草稿与已保存版本不同。是否载入本机草稿？请核对内容后再保存。'))
      ) {
        initial = scene(draft)
        recovered = true
        notify('已恢复未保存的本机草稿')
      }
      if (props.local) history.value = await props.historyLoader()
    } catch {
      notify('部分本机记录无法读取，请检查备份')
    }
    void loadLibrary()
    await open(initial, recovered)
  } catch (e) {
    failure.value = '画布加载失败，请使用新版 Chrome 或 Edge'
    emit('error', e)
    console.error(e)
  }
})
onBeforeUnmount(() => {
  flush()
  ready.value = false
  window.removeEventListener('keydown', shortcuts, true)
  window.removeEventListener('pagehide', flush)
  stop()
  clearTimeout(toastTimer)
  engine?.remove()
  if (symbolURL) URL.revokeObjectURL(symbolURL)
})
function guard(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && ['v', 'g', 'x', 's', 'd'].includes(e.key.toLowerCase()))
    e.stopPropagation()
}
function switchPanel(name: string) {
  panel.value = panel.value === name ? '' : name
}
function zoom(direction: -1 | 0 | 1, event?: WheelEvent) {
  if (!ready.value) return
  const percent = direction ? stepZoom(engine.data.scale!, direction) : 100
  engine.scale(percent / 100, event && { x: event.clientX, y: event.clientY })
}
function wheelZoom(event: WheelEvent) {
  if (!(event.ctrlKey || event.metaKey) || !event.deltaY) return
  event.preventDefault()
  event.stopPropagation()
  zoom(event.deltaY < 0 ? 1 : -1, event)
}
function wire() {
  if (!ready.value) return
  wiring.value = !wiring.value
  engine.setOptions({
    anchorMode: wiring.value ? AnchorMode.Drawline | AnchorMode.Hover : AnchorMode.Hover
  })
}
function showPage(name: string) {
  pageTab.value = name
  structure.value = name === '结构'
  if (ready.value) engine.clearActive()
}
function pick(id: string) {
  const p = engine.penMap.get(id)
  if (p) engine.active([p])
  structure.value = false
  pageTab.value = '图纸'
  panel.value = ''
}
function drag(e: DragEvent, k: Kind) {
  e.dataTransfer?.setData('application/x-scada', k)
}
function drop(e: DragEvent) {
  const preset = e.dataTransfer?.getData('application/x-scada-preset')
  if (preset && systemPresets[Number(preset)]) {
    const p = systemPresets[Number(preset)]
    void add(p.type as Kind, e, p)
    return
  }
  const type = e.dataTransfer?.getData('application/x-scada')
  if (type && isKind(type)) void add(type, e)
}
// 只复制绑定配置。真实接口的测试响应不写入图纸。
async function addReading(path: string, numeric: boolean) {
  const owner = selected.value
  if (!owner || preview.value || !ready.value) return
  if (engine.penMap.size >= 2000) return notify('本画面图元已达到 2000 个')
  const simulated = findSource(owner)?.type === '模拟数据'
  const meta = Object.values(components[owner.type!].fields).find((f) => f.path === path)
  const title = meta?.label || path.split('.').pop() || '指标'
  const rule = makeLink('label', numeric ? 'value' : 'text')
  rule.path = path
  if (numeric) {
    rule.unit = meta && 'unit' in meta ? meta.unit : ''
    rule.digits = meta && 'digits' in meta ? meta.digits : -1
  }
  const cx = owner.x! + owner.width! / 2
  let cy = owner.y! + owner.height! + 26
  const taken = new Set(
    items.value
      .filter((p) => p.type === 'label' && Math.abs(p.x! + p.width! / 2 - cx) < 1)
      .map((p) => p.y! + p.height! / 2)
  )
  while (taken.has(cy)) cy += 44
  const p = makeNode('label', cx, cy, numeric ? title + '  {value} {unit}' : title)
  if (numeric && simulated && meta && 'min' in meta && 'max' in meta)
    p.sample = (meta.min + meta.max) / 2
  Object.assign(p, {
    x: cx - 110,
    width: 220,
    fontPx: 17,
    sourceId: owner.sourceId,
    externalId: owner.externalId || (simulated ? owner.id : ''),
    sampleType: simulated ? owner.type : undefined,
    sampleJson: owner.sampleJson,
    linkages: [rule]
  })
  p.anchors![0].x = p.x!
  p.anchors![1].x = p.x! + p.width!
  try {
    Object.assign(p, upgrade(p))
    await engine.addPens([p], Mode.Edit)
    pick(p.id!)
    sync()
  } catch (e) {
    notify(e instanceof Error ? e.message : '无法添加指标文本')
  }
}
async function add(k: Kind, e?: DragEvent, template?: SymbolPen, offset = false) {
  if (!ready.value || preview.value) return
  if (engine.penMap.size >= 2000) {
    notify('本画面图元已达到 2000 个')
    return
  }
  const r = host.value!.getBoundingClientRect(),
    { x, y, scale } = engine.data
  let pen = makeNode(
    k,
    Math.round(((e ? e.clientX - r.left : r.width / 2) - x!) / scale!),
    Math.round(((e ? e.clientY - r.top : r.height / 2) - y!) / scale!)
  )
  if (template) {
    const dx = offset ? 26 : pen.x! - template.x!,
      dy = offset ? 26 : pen.y! - template.y!
    pen = {
      ...template,
      id: pen.id,
      x: template.x! + dx,
      y: template.y! + dy,
      anchors: template.anchors!.map((a) => ({ ...a, x: a.x + dx, y: a.y + dy }))
    }
  }
  if (!template) {
    const fresh = upgrade(pen)
    fresh.linkages.push(...defaultLinks(k))
    if (k === 'pushButton') fresh.reactions = [{ ...newEvent(), action: 'simulate' }]
    Object.assign(pen, upgrade({ ...pen, ...fresh }))
  }
  await engine.addPens([pen], Mode.Edit)
  pick(pen.id!)
  sync()
}
function cleanSelected() {
  const p = selected.value!
  return scene({ version: 1, name: '', pens: [{ ...p, connectedLines: [] }] }).pens[0]
}
function copy() {
  if (!selected.value || selected.value.category === 1) return
  const p = cleanSelected()
  void add(p.type as Kind, undefined, p, true)
}
async function storeFavorites(list: LibraryItem[]) {
  library.value = '我的组件'
  const saved = await saveLibrary(list)
  if (!saved) notify('组件库未保存，请检查后重试')
  return saved
}
async function insertComponent(p: LibraryItem) {
  if (!(await storeFavorites([p, ...favorites.value]))) return false
  await placeFavorite(p)
  return true
}
async function placeFavorite({ studio: _source, ...p }: LibraryItem) {
  await add(p.type as Kind, undefined, p)
}
async function favorite() {
  const p = cleanSelected()
  if (await storeFavorites([p, ...favorites.value.filter((item) => item.id !== p.id)]))
    notify('已保存到我的组件')
}
function forget(i: number) {
  if (confirm('从我的组件移除「' + favorites.value[i].name + '」？已放入图纸的组件将保留。'))
    void storeFavorites(favorites.value.filter((_, j) => j !== i))
}
async function remove() {
  if (!selected.value) return
  await engine.deletePens([...engine.activePens], Mode.Edit)
  engine.clearActive()
  sync()
}
function update(key: string, value: FieldSetting) {
  if (!selected.value) return
  const id = selected.value.id!
  try {
    if (
      typeof value === 'number' &&
      (!Number.isFinite(value) ||
        Math.abs(value) > 1e6 ||
        (['width', 'height', 'lineWidth', 'fontPx'].includes(key) && value < 1) ||
        (key === 'lineWidth' && value > 24) ||
        (key === 'fontPx' && (value < 8 || value > 64)))
    )
      throw Error('请输入有效数值')
    const next = { ...selected.value, [key]: value }
    const setup = upgrade(next)
    const validated = behavior({ ...selected.value, [key]: value }, selected.value.type!)
    const initial =
      selected.value.category === 1 &&
      engine.penMap.get(id) &&
      !(engine.penMap.get(id) as SymbolPen).onWhen
        ? { ...validated, sample: 1 }
        : {}
    const changes = geometryFields.has(key)
      ? geometryChanges(engine.penMap, id, key, Number(value))
      : {
          id,
          ...initial,
          ...(['linkages', 'reactions', 'sampleJson'].includes(key) ? setup : {}),
          [key]: Object.hasOwn(setup, key)
            ? Reflect.get(setup, key)
            : Object.hasOwn(validated, key)
              ? Reflect.get(validated, key)
              : value
        }
    if (Array.isArray(changes)) {
      const beforeUpdate = structuredClone(changes.map((change) => engine.penMap.get(change.id!)!))
      engine.setValue(changes, { mode: Mode.Edit })
      recordGeometry(id, beforeUpdate)
      engine.active([engine.penMap.get(id)!])
    } else {
      engine.setValue(changes, { mode: Mode.Edit, record: true })
    }
    mark()
    sync()
  } catch (e) {
    notify(e instanceof Error ? e.message : '无效属性')
  }
}
function snapshot() {
  // Meta2d 2.0.1 换图后 getData 会向原 pens 数组重复追加图元，以实时图层为准。
  const pens = [...engine.penMap.values()].sort((a, b) => a.index! - b.index!)
  return scene({ version: 1, name: title.value, sources: sources.value, paper: paper.value, pens })
}
let lastSaved = props.initial && scene(props.initial)
async function save() {
  if (!ready.value || saving.value) return
  const changes = changeNumber
  saving.value = true
  let persisted = false
  try {
    if (!title.value.trim()) throw Error('请输入图纸名称')
    const snapshotAtSave = snapshot()
    const data = fullSnapshot(snapshotAtSave)
    await props.persist(data)
    persisted = true
    if (!host.value) return
    lastSaved = snapshotAtSave
    saved.value = true
    dirty.value = changes !== changeNumber
    if (dirty.value) flush()
    else await drafts.write(props.storageKey)
    if (props.local) history.value = await props.historyLoader()
    notify(props.local ? '已保存到当前浏览器' : '图纸已保存')
  } catch (e) {
    emit('error', e)
    notify(
      persisted
        ? '已保存，更新本机草稿或历史失败'
        : e instanceof Error
          ? e.message
          : '保存失败，请检查权限与版本并导出备份'
    )
  } finally {
    saving.value = false
  }
}
function restore() {
  try {
    if (lastSaved) void replace(scene(lastSaved))
  } catch {
    notify('无法读取已保存的画面')
  }
}
function fullSnapshot(base = snapshot()) {
  if (sources.value.some((s) => s.sealed && !s.url))
    throw Error('存在未解密的本机连接，请先重新配置')
  return scene({ ...base, sources: sources.value }, true)
}
function download() {
  try {
    if (sources.value.some((s) => s.type !== '模拟数据')) transfer.value?.show()
    else transfer.value?.save(snapshot(), title.value)
  } catch (e) {
    notify((e as Error).message)
  }
}
async function replace(data: Scene) {
  if (ready.value && confirm('替换当前画面？未保存的修改将丢失。')) {
    await open(data, true)
    return true
  }
  return false
}
async function importScene(raw: Scene) {
  const data = scene(raw, true)
  let external = false
  for (const s of data.sources ?? []) {
    if (s.type === '模拟数据') continue
    external = true
    s.blocked = true
    s.sealed = await lockLocal(s, props.storageKey)
  }
  if ((await replace(data)) && external) notify('外部连接已暂停，请在数据源中逐一检查并确认')
}
async function loadFile() {
  const f = file.value!.files?.[0]
  if (!f) return
  file.value!.value = ''
  try {
    if (f.size > maxFile) throw Error('图纸超过 8 MB')
    const data = JSON.parse(await f.text())
    if (data.format) transfer.value?.show(data)
    else await importScene(data)
  } catch (e) {
    notify(e instanceof SyntaxError ? '无效的图纸文件' : (e as Error).message)
  }
}

async function toggle() {
  if (wiring.value) wire()
  simulation.clear()
  openingKey = ''
  openingDialog.value?.close()
  panel.value = ''
  detail.value = undefined
  notice.value = ''
  engine.clearActive()
  if (preview.value) {
    stop()
    stop = () => {}
    preview.value = false
    engine.setMode(Mode.Edit)
  } else {
    flush()
    sync()
    preview.value = true
    engine.setMode(Mode.Run)
    states.value.clear()
    const close = run(items.value, sources.value, {
      simulation,
      update(changes) {
        engine.setValue(changes, { render: true, preventEvent: true })
        if (detail.value && changes.some((c) => c.id === detail.value?.id && 'deviceState' in c))
          detail.value = { ...(engine.penMap.get(detail.value.id!) as SymbolPen) }
        if (detail.value?.binding)
          reading.value = (engine.penMap.get(detail.value.id!) as SymbolPen)?.live
      },
      fire,
      status: (id, state) => states.value.set(id, state),
      count: (n, a) => {
        stale.value = n
        alarms.value = a
      }
    })
    stop = close
  }
  applyPage()
  await nextTick()
  engine.resize()
  requestAnimationFrame(() => requestAnimationFrame(fit))
}
defineExpose({ save, download })
</script>
<template>
  <div class="scada" :class="{ preview }">
    <header>
      <div class="brand">
        <button title="返回" @click="back"><Back /></button>
        <svg viewBox="0 0 32 32" width="28" height="28">
          <path fill="#428bfa" d="M16 1 30 9 16 17 2 9Z" />
          <path fill="#265cc6" d="M2 11 15 19V31L2 23Z" />
          <path fill="#0bb9b0" d="M30 11 17 19V31L30 23Z" />
        </svg>
        <div>
          <input
            v-if="!preview"
            class="title"
            v-model="title"
            maxlength="60"
            aria-label="画面名称"
          /><b v-else>{{ title }}</b
          ><small>{{
            preview
              ? '运行预览'
              : dirty
                ? '本机草稿 · 未保存'
                : saved
                  ? !local
                    ? '已保存'
                    : '已保存到本机'
                  : '楼宇组态设计器'
          }}</small>
        </div>
      </div>
      <div class="tools row" v-if="!preview">
        <button
          v-if="local"
          title="新建空白画面"
          @click="replace({ version: 1, name: '新建画面', pens: [] })"
        >
          <DocumentAdd />新建
        </button>
        <button title="导入 JSON" @click="file?.click()"><Upload />导入</button>
        <input hidden type="file" accept=".json" ref="file" @change="loadFile" />
        <button title="导出 JSON" @click="download"><Download />导出</button>
        <i></i>
        <button title="撤销" :disabled="!undoable" @click="engine.undo()">
          <RefreshLeft />撤销
        </button>
        <button title="重做" :disabled="!redoable" @click="engine.redo()">
          <RefreshRight />重做
        </button>
        <button
          title="复制图元"
          :disabled="!selected || selected.category === 1 || libraryBusy"
          @click="copy"
        >
          <CopyDocument />复制
        </button>
        <button title="删除选中" :disabled="!selected" @click="remove"><Delete />删除</button>
        <i></i>
        <button title="选择" :class="{ chosen: !wiring }" @click="wiring && wire()">
          <Pointer />选择
        </button>
        <button title="拖动设备锚点绘制管线" :class="{ chosen: wiring }" @click="wire">
          <Share />管线
        </button>
        <button title="网格" :class="{ chosen: paper.grid }" @click="paper.grid = !paper.grid">
          <Grid />网格
        </button>
        <button title="适应画布" @click="fit"><FullScreen />适应</button>
      </div>
      <div class="row end">
        <template v-if="!preview">
          <button title="数据源" class="scada-secondary" @click="showSource">
            <Connection />数据源
          </button>
          <button
            :title="!local ? '保存图纸' : '保存到本机'"
            class="scada-secondary"
            :disabled="!ready || saving"
            @click="save"
          >
            <FolderChecked />保存
          </button>
        </template>
        <button class="primary" :disabled="!ready" @click="toggle">
          <component :is="preview ? EditPen : VideoPlay" />{{ preview ? '返回编辑' : '预览' }}
        </button>
      </div>
    </header>
    <main>
      <aside v-if="!preview" class="library" :class="{ shown: panel === 'lib' }">
        <div class="tabs">
          <button
            v-for="t in ['系统组件', '我的组件', '图纸']"
            :key="t"
            :class="{ chosen: library === t }"
            @click="library = t"
          >
            {{ t }}
          </button>
        </div>
        <template v-if="library === '系统组件'">
          <div class="finder">
            <Search /><input
              v-model="search"
              type="search"
              placeholder="搜索设备或分类"
              aria-label="搜索组件"
            />
          </div>
          <div class="scroll">
            <div v-if="presets.length" class="group">
              <button
                class="groupTitle"
                @click="expand('扩展组件')"
                :aria-expanded="!!search || expanded.includes('扩展组件')"
              >
                <ArrowRight class="chev" />扩展组件<small>{{ presets.length }}</small>
              </button>
              <div v-if="search || expanded.includes('扩展组件')" class="symbols">
                <button
                  v-for="(item, i) in presets"
                  :key="i"
                  :title="item.name"
                  draggable="true"
                  @dragstart="
                    $event.dataTransfer?.setData(
                      'application/x-scada-preset',
                      String(systemPresets.indexOf(item))
                    )
                  "
                  @click="add(item.type as Kind, undefined, item)"
                >
                  <canvas
                    :ref="(el) => el && thumbnail(el, item.type, paper.flat, item.component, item.tint)"
                  ></canvas
                  >{{ item.name }}
                </button>
              </div>
            </div>
            <div v-for="group in filtered" :key="group.title" class="group">
              <button
                class="groupTitle"
                @click="expand(group.title)"
                :aria-expanded="!!search || expanded.includes(group.title)"
              >
                <ArrowRight class="chev" />{{ group.title }}<small>{{ group.types.length }}</small>
              </button>
              <div v-if="search || expanded.includes(group.title)" class="symbols">
                <button
                  v-for="kind in group.types"
                  :key="kind"
                  :title="String(catalog[kind][0])"
                  draggable="true"
                  @dragstart="drag($event, kind)"
                  @click="add(kind)"
                >
                  <canvas :ref="(el) => el && thumbnail(el, kind, paper.flat)"></canvas
                  >{{ catalog[kind][0] }}
                </button>
              </div>
            </div>
            <p v-if="!filtered.length && !presets.length" class="empty">没有匹配的组件</p>
          </div>
          <div class="libFoot">
            <button
              class="scada-secondary"
              :disabled="!selected || selected.category === 1"
              @click="favorite"
            >
              <Star />保存为我的组件
            </button>
          </div>
        </template>
        <div class="fields scroll" v-else-if="library === '我的组件'">
          <div class="personal-title">
            <strong>我的组件 · {{ favorites.length }}</strong
            ><button
              aria-label="如何同步为系统组件"
              :aria-expanded="showHelp"
              @click="showHelp = !showHelp"
            >
              <QuestionFilled />
            </button>
          </div>
          <p v-if="showHelp" class="personal-help">
            个人组件仅自己可见。需要团队复用时，点击组件旁的下载图标，检查名称和联动路径，联系开发者将预设文件加入系统组件库并发布。导出会清除设备编号、连接引用、手动样本和事件。
          </p>
          <p v-if="libraryError" role="alert">
            {{ libraryError }}<button class="scada-secondary" @click="loadLibrary">重新加载</button>
          </p>
          <button
            class="primary source"
            :disabled="libraryBusy || !!libraryError"
            @click="componentDialog?.open()"
          >
            {{ generate ? 'AI 生成 / 导入组件' : '导入设备组件' }}
          </button>
          <button class="scada-secondary source" @click="studioOpen = true">
            <EditPen />组件设计器
          </button>
          <p v-if="!favorites.length && !libraryBusy && !libraryError">
            选中设备后点击「保存为我的组件」，可复用它的外观、事件、动效和点位配置。
          </p>
          <div v-for="(item, index) in favorites" :key="item.id" class="fav">
            <button @click="placeFavorite(item)">
              <canvas
                :ref="(el) => el && thumbnail(el, item.type, paper.flat, item.component, item.tint)"
              ></canvas
              >{{ item.name }}
            </button>
            <button
              title="导出系统组件预设"
              aria-label="导出系统组件预设"
              @click="exportPreset(item)"
            >
              <Download />
            </button>
            <button
              title="移除组件"
              :disabled="libraryBusy || !!libraryError"
              @click="forget(index)"
            >
              <Delete />
            </button>
          </div>
        </div>
        <div class="fields scroll" v-else>
          <h3>图纸模板</h3>
          <button class="layer" @click="replace(example())"><OfficeBuilding />中央空调冷站</button>
          <button class="layer" @click="replace(waterExample())"><Refresh />循环供水系统</button>
          <button class="layer" @click="replace(hydronicExample())">
            <Connection />给排水与换热系统
          </button>
          <button class="layer" @click="replace(ventilationExample())">
            <WindPower />新风机系统
          </button>
          <button
            v-for="item in factoryTemplates"
            :key="item.name"
            class="layer"
            @click="replace(item.make())"
          >
            <Box />{{ item.name }}
          </button>
          <h3>本机保存记录</h3>
          <button class="layer" v-if="saved && local" @click="restore">
            <FolderChecked />最近保存的画面
          </button>
          <button
            class="layer"
            v-for="(entry, i) in history"
            :key="i"
            @click="replace(scene(entry.data))"
          >
            {{ entry.data.name }}<small>{{ entry.time }}</small>
          </button>
          <p>
            {{
              !local
                ? '保存位置由接入系统决定。本机仅保留草稿。'
                : '手动保存时保留最近五份历史版本。跨浏览器使用请导出图纸。'
            }}
          </p>
        </div>
      </aside>
      <section
        ref="host"
        class="board"
        @wheel.capture="wheelZoom"
        @dragover.capture.prevent.stop
        @drop.capture.prevent.stop="drop"
        @click.capture="clickPen"
        @dblclick.capture.stop="clickPen"
        @keydown.capture="guard"
      >
        <div v-if="!ready" class="loading">{{ failure || '正在加载画布…' }}</div>
        <button
          v-if="grip && !wiring && !preview"
          class="rotate-grip"
          :style="grip"
          aria-label="拖动旋转"
          title="拖动旋转，按住 Shift 每 15° 对齐，双击复位"
          @pointerdown.stop.prevent="beginRotate"
          @pointermove.stop="dragRotate"
          @pointerup.stop="finishRotate(false)"
          @lostpointercapture="finishRotate(true)"
          @click="($event.detail === 2 || !$event.detail) && update('rotate', 0)"
        >
          <RefreshRight />
        </button>
      </section>
      <aside v-if="!preview" class="property" :class="{ shown: panel === 'prop' }">
        <Inspector
          v-if="selected && !structure"
          :pen="selected"
          :sources="sources"
          :key="selected.id"
          @set="update"
          @reading="addReading"
          @layer="engine.toFrontOrBack($event)"
          @source="showSource"
          @create="dialog?.open(selected)"
        />
        <template v-else>
          <div class="tabs">
            <button
              v-for="name in ['图纸', '通信', '结构']"
              :key="name"
              :class="{ chosen: pageTab === name }"
              @click="showPage(name)"
            >
              {{ name }}
            </button>
          </div>
          <div class="fields scroll" v-if="pageTab === '图纸'">
            <h3>画面设置</h3>
            <label>图纸名称<input v-model="title" maxlength="60" /></label>
            <label
              >设备视图<select v-model="paper.flat" aria-label="设备视图">
                <option :value="false">2.5D 立体</option>
                <option :value="true">2D 平面</option>
              </select></label
            >
            <label
              >背景颜色
              <div class="swatch">
                <input type="color" v-model="paper.background" />{{ paper.background }}
              </div></label
            >
            <label>显示网格<input type="checkbox" v-model="paper.grid" /></label>
            <label>网格吸附<input type="checkbox" v-model="paper.snap" /></label>
            <label
              >网格间距<select v-model.number="paper.step">
                <option v-for="n in [12, 16, 20, 24, 32, 48]" :key="n" :value="n">
                  {{ n }} px
                </option>
              </select></label
            >
            <h3>数据源</h3>
            <button class="scada-secondary source" @click="showSource">
              <Connection />管理数据源 · {{ sources.length }}<Setting />
            </button>
            <h3>画面统计</h3>
            <div class="stats">
              <div v-for="(n, key) in stats" :key="key">
                <b>{{ n }}</b
                ><small>{{ key }}</small>
              </div>
            </div>
            <h3>快速操作</h3>
            <div v-for="(v, k) in tips" :key="k" class="tip">
              {{ k }}<kbd>{{ v }}</kbd>
            </div>
          </div>
          <div class="fields scroll" v-else-if="pageTab === '通信'">
            <h3>运行数据源</h3>
            <button class="scada-secondary source" @click="showSource">
              管理数据源 · {{ sources.length }}<Setting />
            </button>
            <p>预览时连接已绑定的数据源。选中图元后在数据页切换来源。</p>
            <template v-for="s in sources" :key="s.id">
              <h3>{{ s.name }} · {{ s.type }}</h3>
              <small v-if="s.deviceId">{{ s.deviceId }}</small>
              <button v-for="p in bySource(s.id)" :key="p.id" class="layer" @click="pick(p.id!)">
                {{ p.name || '管线' }}<small>{{ p.externalId || p.binding || '属性绑定' }}</small>
              </button>
              <small v-if="!bySource(s.id).length">暂无绑定</small>
            </template>
            <h3 v-if="orphaned.length">来源缺失，请重新绑定</h3>
            <button v-for="p in orphaned" :key="p.id" class="layer" @click="pick(p.id!)">
              {{ p.name || '管线' }}
            </button>
          </div>
          <div class="fields scroll" v-else>
            <h3>图层顺序 · {{ items.length }}</h3>
            <button v-for="p in items" :key="p.id" class="layer" @click="pick(p.id!)">
              <component :is="p.category === 1 ? Share : Box" />{{ p.name || '管线' }}
            </button>
          </div>
        </template>
        <div class="libFoot" v-if="selected && !structure">
          <button class="scada-secondary" @click="showPage('结构')"><Files />图层列表</button>
        </div>
      </aside>
      <div class="face" v-if="preview && detail">
        <button class="close" title="关闭详情" @click="detail = undefined"><Close /></button>
        <h2>{{ detail.deviceState?.name || detail.name }}</h2>
        <p v-if="detail.externalId">外部设备 ID　{{ detail.externalId }}</p>
        <p v-if="detail.deviceState?.gate !== undefined">
          闸杆　{{
            detail.deviceState.gate === null ? '无数据' : detail.deviceState.gate ? '开启' : '关闭'
          }}
        </p>
        <p v-if="!detail.binding && hasBinding(detail)">
          属性联动 · {{ findSource(detail)?.name || '来源缺失' }}
        </p>
        <template v-else>
          <p>点位　{{ detail.binding || '示例值' }}</p>
          <strong>{{
            reading == null
              ? '无数据'
              : (detail.digits == null ? reading : reading.toFixed(detail.digits)) +
                ' ' +
                (detail.unit || '')
          }}</strong>
          <p>
            {{
              reading == null ? '等待有效数据' : alarmed(detail, reading) ? '数值越限' : '数据有效'
            }}
            · {{ findSource(detail)?.name || '来源缺失' }}
          </p>
          <p v-if="detail.alarmEnabled">越限条件　≤ {{ detail.low }} 或 ≥ {{ detail.high }}</p>
        </template>
      </div>
    </main>
    <footer>
      <div class="row compact" v-if="!preview">
        <button @click="switchPanel('lib')">组件</button
        ><button @click="switchPanel('prop')">属性</button>
      </div>
      <details v-if="preview" class="source-status">
        <summary class="status" :class="{ online: online > 0 && online === states.size }">
          {{ states.size ? online + ' / ' + states.size + ' 个来源收数中' : '无绑定点位' }} ▴
        </summary>
        <div>
          <p v-for="[id, state] in states" :key="id">
            {{ sources.find((s) => s.id === id.split(':')[0])?.name || '未知来源' }}
            {{ id.includes(':') ? id.slice(id.indexOf(':') + 1) : '' }}　{{ state }}
          </p>
        </div>
      </details>
      <span v-else class="status">{{ sources.length }} 个数据源 · 编辑中</span>
      <span class="hint" v-if="preview">{{ stale }} 个点位无数据　{{ alarms }} 个越限</span>
      <span class="hint" v-else>{{
        wiring
          ? '从锚点拖向目标设备，Esc 退出连线'
          : grip
            ? '拖动上方手柄旋转 · Shift 每 15° 对齐 · 双击手柄复位'
            : '拖动图元放置 · 从锚点拖出管线 · 右键平移'
      }}</span>
      <div class="row end">
        <button title="缩小" :disabled="scale <= 10" @click="zoom(-1)"><Minus /></button>
        <button class="scada-zoom" title="恢复到 100%（Ctrl + 0）" @click="zoom(0)">
          {{ scale }}%
        </button>
        <button title="放大" :disabled="scale >= 500" @click="zoom(1)"><Plus /></button
        ><button title="画布居中" @click="fit"><FullScreen /></button>
      </div>
    </footer>
    <div v-if="notice" class="toast" role="status">{{ notice }}</div>
    <dialog ref="openingDialog" class="source-dialog opening-dialog" aria-label="模拟调节水阀开度">
      <form @submit.prevent="applyOpening">
        <div class="source-head">
          <b>模拟调节水阀开度</b
          ><button type="button" aria-label="关闭" @click="openingDialog?.close()">
            <Close />
          </button>
        </div>
        <p>仅在本次预览中生效，不会向现场设备发送指令。</p>
        <div class="row">
          <input
            v-model.number="opening"
            aria-label="模拟开度滑块"
            type="range"
            min="0"
            max="100"
          />
          <input
            v-model.number="opening"
            aria-label="水阀开度"
            type="number"
            min="0"
            max="100"
            required
          />
          %
        </div>
        <div class="row end">
          <button class="scada-secondary" type="button" @click="openingDialog?.close()">
            取消
          </button>
          <button class="primary">应用到预览</button>
        </div>
      </form>
    </dialog>
    <TransferDialog ref="transfer" :snapshot="fullSnapshot" :load="importScene" />
    <ComponentDialog ref="componentDialog" :generate="generate" :insert="insertComponent" />
    <ComponentStudio
      v-if="studioOpen"
      :items="favorites"
      :presets="systemPresets"
      :insert="insertComponent"
      :disabled="libraryBusy || !!libraryError"
      @close="studioOpen = false"
    />
    <SourceDialog
      :storage-key="storageKey"
      ref="dialog"
      :sources="sources"
      :pens="items"
      @apply="setSource"
      @remove="removeSource"
    />
  </div>
</template>
