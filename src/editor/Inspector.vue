<script setup lang="ts">
import type { Source } from '../data/source'
import type { SymbolPen, Kind } from '../scene/scene'
import type { Linkage, Reaction, Setting as FieldSetting } from '../automation/automation'
import { computed, ref, nextTick, shallowRef, watch, onBeforeUnmount } from 'vue'
import { Setting, RefreshLeft, RefreshRight } from '@element-plus/icons-vue'
import BindingField from '../data/BindingField.vue'
import RuleDialog from '../automation/RuleDialog.vue'
import FieldPicker from '../data/FieldPicker.vue'
import { checkPath } from '../data/path.js'
import { basicKinds, legacyKinds, catalog, thumbnail, supportsFlanges } from '../devices/symbols.js'
import { effectName } from '../devices/components.js'
import { defaultId, usesDevice } from '../data/source'
import { parseSample, actionNames, eventNames } from '../automation/automation'
import { fieldsOf, exampleData, probe } from '../data/samples'

const props = defineProps<{ pen: SymbolPen; sources: Source[] }>()
const emit = defineEmits<{
  set: [key: string, value: FieldSetting]
  source: []
  create: []
  layer: [boolean]
  reading: [path: string, numeric: boolean]
}>()
function addReading() {
  picker.value?.open((path) => {
    const field = fields.value.find((f) => f.path === path)
    if (field) emit('reading', path, ['数值', 'number'].includes(field.type))
  })
}
const sampleKinds = (Object.keys(catalog) as Kind[]).filter(
  (k) => !basicKinds.has(k) && !legacyKinds.has(k)
)
const textRule = computed(() =>
  props.pen.linkages?.find((r) => r.key === 'value' || r.key === 'text')
)
function bindText(key: string) {
  dialog.value?.open(props.pen.linkages?.findIndex((r) => r.key === key) ?? -1, false, key)
}
const current = computed(() =>
  props.sources.find((s) => s.id === (props.pen.sourceId ?? defaultId))
)
const sourceName = computed(
  () =>
    (current.value?.name || '来源缺失') + ' · ' + (props.pen.externalId || props.pen.name || '管线')
)
const line = computed(() => props.pen.category === 1)
const angle = computed(() => Number((props.pen.rotate ?? 0).toFixed(4)))
const dims = { x: 'X 坐标', y: 'Y 坐标', width: '宽度', height: '高度' }
const tab = ref('外观'),
  events = computed(() => tab.value === '事件')
const list = computed(() =>
  events.value ? (props.pen.reactions ?? []) : (props.pen.linkages ?? [])
)
const picker = ref<InstanceType<typeof FieldPicker>>(),
  dialog = ref<InstanceType<typeof RuleDialog>>()
const dynamic = ref(!!props.pen.namePath),
  pathError = ref(''),
  testing = ref(false),
  status = ref(''),
  response = shallowRef<unknown>()
const editor = ref<HTMLDialogElement>(),
  json = ref(''),
  error = ref('')
const sample = computed(
  () =>
    response.value ??
    (current.value?.type === '模拟数据' || props.pen.sampleJson
      ? exampleData(props.pen)
      : undefined)
)
const origin = computed(() =>
  response.value !== undefined && current.value?.type !== '模拟数据'
    ? '接口样本'
    : props.pen.sampleJson
      ? '手动示例'
      : current.value?.type === '模拟数据'
        ? '组件模拟数据'
        : '暂无样本'
)
const fields = computed(() =>
  fieldsOf(
    sample.value,
    current.value?.type === '模拟数据' && !props.pen.sampleJson
      ? props.pen.sampleType || props.pen.type
      : undefined
  )
)
let stop: (() => void) | undefined
function reset() {
  stop?.()
  stop = undefined
  testing.value = false
  status.value = ''
  response.value = undefined
}
watch(
  [current, () => props.pen.sampleType, () => props.pen.externalId, () => props.pen.sampleJson],
  reset
)
watch(
  () => props.pen.namePath,
  (v) => {
    dynamic.value = !!v
  }
)
onBeforeUnmount(reset)
function nameMode(e: Event) {
  dynamic.value = (e.target as HTMLSelectElement).value === 'path'
  emit('set', 'namePath', dynamic.value ? '$.name' : '')
}
function pickName() {
  picker.value?.open((path) => emit('set', 'namePath', path))
}
function test() {
  const active = testing.value
  reset()
  if (active || !current.value) return
  if (current.value.type === '模拟数据') {
    response.value = exampleData(props.pen)
    status.value = '已刷新模拟数据'
    return
  }
  testing.value = true
  try {
    stop = probe(current.value, props.pen.externalId ?? '', (data, msg) => {
      response.value = data
      status.value = msg
      testing.value = false
    })
  } catch (e) {
    testing.value = false
    status.value = (e as Error).message
  }
}
function manual() {
  error.value = ''
  json.value =
    props.pen.sampleJson ||
    JSON.stringify(current.value?.type === '模拟数据' ? exampleData(props.pen) : {}, null, 2)
  editor.value?.showModal()
}
function format() {
  try {
    json.value = JSON.stringify(parseSample(json.value), null, 2)
    error.value = ''
  } catch {
    error.value = '请检查 JSON 格式，支持对象与数组。'
  }
}
function saveSample(clear: boolean) {
  try {
    const value = clear ? '' : JSON.stringify(parseSample(json.value))
    reset()
    emit('set', 'sampleJson', value)
    editor.value?.close()
  } catch {
    error.value = '请填写有效 JSON 对象或数组，最多 65536 个字符。'
  }
}
function summary(r: Linkage | Reaction) {
  if ('action' in r)
    return [
      r.path && r.when !== 'change' ? r.op + ' ' + r.expected : '',
      actionNames[r.action],
      r.message
    ]
      .filter(Boolean)
      .join(' · ')
  if (r.mode === 'match')
    return r.rows[0].op + ' ' + r.rows[0].expected + ' · ' + r.rows.length + ' 条条件'
  if (r.mode === 'range') return r.min + ' ~ ' + r.max + ' → ' + r.start + ' ~ ' + r.end
  return r.mode === 'always' ? r.period + ' 秒' : '直接取值 ' + r.unit
}
function saveLink(i: number, r: Linkage) {
  const next = [...(props.pen.linkages ?? [])]
  next[i < 0 ? next.length : i] = r
  emit('set', 'linkages', next)
}
function saveReaction(i: number, r: Reaction) {
  const next = [...(props.pen.reactions ?? [])]
  next[i < 0 ? next.length : i] = r
  emit('set', 'reactions', next)
}
function toggle(i: number) {
  const r = list.value[i]
  if ('key' in r) saveLink(i, { ...r, enabled: !r.enabled })
  else saveReaction(i, { ...r, enabled: !r.enabled })
}
function remove(i: number) {
  if (events.value)
    emit(
      'set',
      'reactions',
      (props.pen.reactions ?? []).filter((_, j) => i !== j)
    )
  else
    emit(
      'set',
      'linkages',
      (props.pen.linkages ?? []).filter((_, j) => i !== j)
    )
}
function change(key: string, event: Event) {
  const field = event.target as HTMLInputElement
  let value: string | number | boolean | undefined = field.value.trim()
  if (field.type === 'checkbox') value = field.checked
  if (field.type === 'number')
    value = key === 'digits' && !field.value ? undefined : field.valueAsNumber
  if (key === 'binding' || key === 'namePath') {
    pathError.value = ''
    try {
      checkPath(value)
    } catch {
      pathError.value = '路径未保存，请检查字段、引号和筛选条件'
      field.value = props.pen[key] ?? ''
      return
    }
  }
  emit('set', key, value)
  if (field.type === 'number')
    void nextTick(() => {
      field.value = String(key === 'rotate' ? angle.value : (Reflect.get(props.pen, key) ?? ''))
    })
}
</script>
<template>
  <div class="inspect" :key="pen.id">
    <div class="tabs"
      ><button
        v-for="name in ['外观', '数据', '联动', '事件']"
        :key="name"
        :class="{ chosen: tab === name }"
        @click="tab = name"
        >{{ name }}</button
      ></div
    >
    <div class="fields">
      <div class="identity"
        ><canvas
          v-if="!line"
          :ref="(el) => el && thumbnail(el, pen.type, pen.flat, pen.component, pen.tint)"
        ></canvas
        ><div
          ><b>{{ pen.name || '未命名' }}</b
          ><small
            >{{ line ? '管线' : catalog[pen.type as Kind]?.[0] }} · {{ pen.id?.slice(0, 8) }}</small
          ></div
        ></div
      >
      <template v-if="tab === '外观'">
        <template v-if="!line">
          <h3>位置与尺寸</h3>
          <div class="pair">
            <label v-for="(label, key) in dims" :key="key"
              >{{ label
              }}<input
                type="number"
                step="1"
                :value="Math.round(pen[key] ?? 0)"
                @change="change(key, $event)"
            /></label>
          </div>
          <div class="angle-tools">
            <label
              >旋转角度（°）<input
                type="number"
                step="any"
                aria-label="旋转角度"
                :value="angle"
                @change="change('rotate', $event)"
            /></label>
            <button
              title="逆时针旋转 90°"
              aria-label="逆时针旋转 90°"
              @click="emit('set', 'rotate', angle - 90)"
              ><RefreshLeft
            /></button>
            <button
              title="顺时针旋转 90°"
              aria-label="顺时针旋转 90°"
              @click="emit('set', 'rotate', angle + 90)"
              ><RefreshRight
            /></button>
            <button title="恢复到 0°" :disabled="!angle" @click="emit('set', 'rotate', 0)"
              >复位</button
            >
          </div>
          <template v-if="pen.type === 'label'">
            <h3>文本内容</h3>
            <label
              >内容<input :value="pen.name" maxlength="60" @change="change('name', $event)"
            /></label>
            <div class="pair">
              <button
                v-if="textRule?.key !== 'text'"
                class="scada-secondary"
                @click="bindText('value')"
                >{{ textRule ? '编辑数值绑定' : '绑定数值' }}</button
              >
              <button
                v-if="textRule?.key !== 'value'"
                class="scada-secondary"
                @click="bindText('text')"
                >{{ textRule ? '编辑文本绑定' : '绑定文本' }}</button
              >
            </div>
            <p v-if="textRule?.key === 'value'"
              >默认显示数值和单位。自定义格式示例「流量 {value} {unit}」。</p
            >
            <p v-if="textRule">在「联动」中可移除绑定或切换取值方式。</p>
          </template>
          <h3>材质与标注</h3>
          <label
            >主题色<div class="swatch"
              ><input type="color" :value="pen.tint" @change="change('tint', $event)" />{{
                pen.tint
              }}</div
            ></label
          >
          <label v-if="!['label', 'meter', 'lamp', 'gauge', 'thermometer'].includes(pen.type!)"
            >显示名称<input
              type="checkbox"
              :checked="!pen.hideName"
              @change="emit('set', 'hideName', !pen.hideName)"
          /></label>
          <label
            v-if="!pen.component && supportsFlanges(pen.type!)"
            title="连接管线后，在设备接口处显示法兰圈"
          >
            接口法兰<input
              type="checkbox"
              :checked="pen.showFlanges"
              @change="emit('set', 'showFlanges', !pen.showFlanges)"
            />
          </label>
          <template v-if="!pen.hideName">
            <label v-if="!['lamp', 'gauge', 'thermometer'].includes(pen.type!)"
              >字号<input
                type="number"
                min="8"
                max="64"
                :value="pen.fontPx"
                @change="change('fontPx', $event)"
            /></label>
            <label v-if="!['label', 'meter', 'lamp', 'gauge', 'thermometer'].includes(pen.type!)"
              >文字颜色<div class="swatch"
                ><input
                  type="color"
                  :value="pen.captionColor || '#243f5b'"
                  @change="change('captionColor', $event)"
                />{{ pen.captionColor || '#243f5b' }}</div
              ></label
            >
          </template>
        </template>
        <template v-else>
          <label
            >管线颜色<input type="color" :value="pen.color" @change="change('color', $event)"
          /></label>
          <label
            >线宽<input
              type="number"
              min="1"
              max="24"
              :value="pen.lineWidth"
              @change="change('lineWidth', $event)"
          /></label>
        </template>
        <h3>图层顺序</h3>
        <div class="pair"
          ><button class="scada-secondary" @click="emit('layer', true)">置于顶层</button
          ><button class="scada-secondary" @click="emit('layer', false)">置于底层</button></div
        >
      </template>
      <template v-if="tab === '数据'">
        <h3>设备绑定</h3>
        <BindingField label="数据源" v-slot="{ id }">
          <select
            :id="id"
            aria-label="图元数据源"
            :value="pen.sourceId ?? defaultId"
            @change="change('sourceId', $event)"
          >
            <option v-if="!current" disabled :value="pen.sourceId">来源缺失</option>
            <option v-for="s in sources" :key="s.id" :value="s.id"
              >{{ s.name }} · {{ s.type }}</option
            >
          </select>
        </BindingField>
        <div class="pair">
          <button class="scada-secondary" @click="emit('create')">＋ 新建数据源</button>
          <button class="scada-secondary" @click="emit('source')"><Setting />管理来源</button>
        </div>
        <label
          >外部设备 ID<input
            maxlength="128"
            :value="pen.externalId"
            placeholder="如 GATE-01"
            @change="change('externalId', $event)"
        /></label>
        <p v-if="current && usesDevice(current) && !pen.externalId" role="alert"
          >当前模板需要填写设备 ID</p
        >
        <label v-if="current?.type === '模拟数据' && basicKinds.has(pen.type!)"
          >模拟设备类型
          <select :value="pen.sampleType || ''" @change="change('sampleType', $event)">
            <option value="">图元自身</option
            ><option v-for="k in sampleKinds" :key="k" :value="k">{{ catalog[k][0] }}</option>
          </select></label
        >
        <p v-if="current?.type === '模拟数据' && pen.sampleType"
          >与设备使用相同的类型和外部设备 ID，可同步模拟数据。</p
        >
        <div class="row name-line"
          >设备名称
          <select aria-label="名称方式" :value="dynamic ? 'path' : 'manual'" @change="nameMode">
            <option value="manual">手动输入</option
            ><option value="path">数据绑定</option>
          </select>
        </div>
        <BindingField class="point-editor" v-if="dynamic" label="名称路径" v-slot="{ id }">
          <div class="pick-row"
            ><input
              :id="id"
              :value="pen.namePath"
              placeholder="$.name"
              maxlength="512"
              @change="change('namePath', $event)"
            /><button title="选择名称属性" class="scada-secondary" @click="pickName"
              >选择</button
            ></div
          >
        </BindingField>
        <label
          >{{ dynamic ? '默认名称' : '名称'
          }}<input :value="pen.name" maxlength="60" @change="change('name', $event)"
        /></label>
        <p role="alert" v-if="pathError">{{ pathError }}</p>
        <button class="source primary" :disabled="!current" @click="test">{{
          testing ? '停止测试' : '测试设备数据'
        }}</button>
        <p role="status" v-if="status">{{ status }}</p>
        <div class="row structure-title"
          ><b>数据结构</b
          ><button class="scada-secondary" @click="manual">{{
            pen.sampleJson ? '编辑示例' : '录入示例'
          }}</button></div
        >
        <p
          >{{ origin }}<span v-if="sample !== undefined"> · {{ fields.length }} 项</span></p
        >
        <div class="mini-schema" v-if="fields.length">
          <div
            v-for="f in fields"
            :key="f.path"
            :title="f.path + '   ' + f.value"
            :style="{ paddingLeft: f.depth * 10 + 6 + 'px' }"
            ><span>{{ f.branch ? '▾ ' : '' }}{{ f.label }}</span
            ><code>{{ f.value }}</code></div
          >
        </div>
        <p v-else>测试返回的数据和手动录入的 JSON 都可以用于选择属性。</p>
        <p v-if="current?.type === '模拟数据'"
          >示例值按设备类型生成。保存手动示例后，模拟预览将使用该示例。</p
        >
        <p v-else>测试响应只供当前编辑使用。预览始终读取真实接口。</p>
        <button
          v-if="!line && !basicKinds.has(pen.type!) && fields.length"
          class="scada-secondary source"
          @click="addReading"
          >＋ 添加指标文本</button
        >
        <button class="scada-secondary source" @click="tab = '联动'"
          >配置属性联动 <span>→</span></button
        >
        <dialog ref="editor" class="source-dialog sample-editor" aria-label="录入示例数据">
          <div class="source-head"
            ><h2>录入示例数据</h2><button @click="editor?.close()">取消</button></div
          >
          <p
            >填写数据源根路径提取后的 JSON
            对象或数组。手动示例随组件写入图纸和收藏，请勿录入密钥或个人信息。</p
          >
          <textarea
            aria-label="示例 JSON"
            v-model="json"
            maxlength="65536"
            spellcheck="false"
          ></textarea>
          <p role="alert" v-if="error">{{ error }}</p>
          <div class="row">
            <button v-if="pen.sampleJson" class="scada-secondary" @click="saveSample(true)"
              >清除示例</button
            >
            <button class="scada-secondary" @click="format">格式化</button>
            <button class="primary" @click="saveSample(false)">保存示例</button>
          </div>
        </dialog>
      </template>
      <template v-if="tab === '联动' || tab === '事件'">
        <h3>{{ events ? '交互事件' : '属性联动' }} · {{ list.length }}</h3>
        <button class="primary source" @click="dialog?.open(-1, events)"
          >＋ 添加{{ events ? '事件' : '联动' }}</button
        >
        <p>{{
          events ? '交互和属性变化可以触发多条独立事件。' : '为每种效果选择属性，独立配置变化条件。'
        }}</p>
        <div class="link-card" v-for="(r, i) in list" :key="tab + i" :class="{ muted: !r.enabled }">
          <div class="row"
            ><b>{{ 'key' in r ? effectName(pen.type, r.key) : eventNames[r.when] }}</b>
            <input
              type="checkbox"
              :aria-label="'启用规则 ' + (i + 1)"
              :checked="r.enabled"
              @change="toggle(i)"
          /></div>
          <button class="link-detail" @click="dialog?.open(i, events)">
            <code>{{
              r.path ||
              ('key' in r
                ? r.mode === 'always'
                  ? '始终启用'
                  : '待选择属性'
                : actionNames[r.action])
            }}</code>
            <small>{{ summary(r) }}</small>
          </button>
          <div class="row link-actions"
            ><button @click="dialog?.open(i, events)">编辑</button
            ><button @click="remove(i)">删除</button></div
          >
        </div>
      </template>
      <FieldPicker ref="picker" :fields="fields" :title="sourceName" />
      <RuleDialog
        ref="dialog"
        :pen="pen"
        :fields="fields"
        :sample="sample"
        :source-name="sourceName"
        @link="saveLink"
        @reaction="saveReaction"
      />
    </div>
  </div>
</template>
