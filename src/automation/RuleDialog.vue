<script setup lang="ts">
import type { Linkage, Reaction } from './automation'
import type { SymbolPen } from '../scene/scene'
import type { Field } from '../data/samples'
import { ref, computed, onBeforeUnmount } from 'vue'
import { components, effectName } from '../devices/components.js'
import {
  kindOf,
  makeLink,
  newEvent,
  comparisons,
  eventNames,
  actionNames,
  resolveEffect,
  validateLink,
  validateEvent
} from './automation'
import { readField, devicePath } from '../data/source'
import { draw, penDefines } from '../devices/symbols.js'
import FieldPicker from '../data/FieldPicker.vue'
import BindingField from '../data/BindingField.vue'
const props = defineProps<{
  pen: SymbolPen
  fields: Field[]
  sample: unknown
  sourceName: string
}>()
const emit = defineEmits<{ link: [i: number, r: Linkage]; reaction: [i: number, e: Reaction] }>()
const box = ref<HTMLDialogElement>(),
  picker = ref<InstanceType<typeof FieldPicker>>(),
  canvas = ref<HTMLCanvasElement>()
const draft = ref<Linkage>(),
  event = ref<Reaction>(),
  error = ref(''),
  trial = ref('')
const type = computed(() => props.pen.type!),
  def = computed(() => components[type.value])
const title = computed(() =>
  event.value ? '配置事件' : draft.value ? effectName(type.value, draft.value.key) : '添加联动'
)
const kind = computed(() => (draft.value ? kindOf(draft.value.key) : ''))
const suffix = computed(() =>
  ['angle', 'gateAngle', 'pan'].includes(draft.value?.key || '')
    ? '°'
    : draft.value?.key === 'speed'
      ? '倍'
      : '%'
)
const activeLabels: Record<string, string[]> = {
  coilSection: ['制冷', '制暖'],
  breaker: ['合闸', '分闸'],
  pushButton: ['按下', '弹起']
}
const labels = computed(
  () =>
    (
      ({
        gate: ['抬杆', '落杆'],
        activeState: activeLabels[type.value] || ['开启', '关闭'],
        alertState: type.value === 'smartCover' ? ['移位', '正常'] : ['报警', '正常'],
        visible: ['显示', '隐藏'],
        unlock: ['解锁', '锁定'],
        power: ['点亮', '熄灭'],
        valve: ['开启', '关闭'],
        reverse: ['反向', '正向']
      }) as Record<string, string[]>
    )[draft.value?.key || ''] || ['启用', '暂停']
)
const choices = computed(() =>
  [
    { label: '组件专属', keys: Object.keys(def.value.special) },
    { label: '通用联动', keys: def.value.common as string[] }
  ].filter((g) => g.keys.length)
)
const modeText = {
  match: '条件判断与多值映射',
  direct: '直接取值',
  range: '数值驱动',
  always: '始终启用'
}
const modes = computed<Array<keyof typeof modeText>>(() =>
  kind.value === 'range'
    ? ['range']
    : kind.value === 'value'
      ? ['direct']
      : kind.value === 'text'
        ? ['direct', 'match']
        : kind.value === 'motion'
          ? ['match', 'always']
          : ['match']
)
const bound = computed(() =>
  event.value
    ? ['change', 'enter', 'leave'].includes(event.value.when)
      ? event.value
      : undefined
    : draft.value?.mode === 'always'
      ? undefined
      : draft.value
)
const sampleValue = computed(() => {
  try {
    return readField(props.sample, devicePath(bound.value?.path, props.pen.externalId))
  } catch {
    return undefined
  }
})
const sampleText = computed(() =>
  sampleValue.value === undefined
    ? '尚未匹配，请核对路径或在数据页获取样本'
    : JSON.stringify(sampleValue.value).slice(0, 128)
)
const result = computed(() =>
  draft.value ? resolveEffect(draft.value, trial.value || sampleValue.value) : null
)
const previewText = computed(() =>
  result.value == null
    ? '无数据'
    : typeof result.value === 'boolean'
      ? labels.value[result.value ? 0 : 1]
      : String(result.value)
)
function used(key: string) {
  const conflicts: Record<string, string> = {
    gate: 'gateAngle',
    gateAngle: 'gate',
    valve: 'opening',
    opening: 'valve',
    ...(type.value === 'label' ? { value: 'text', text: 'value' } : {})
  }
  if (props.pen.linkages?.some((r) => r.key === key)) return '已添加'
  return props.pen.linkages?.some((r) => r.key === conflicts[key]) ? '互斥' : ''
}
function noExpected(op: string) {
  return ['有值', '为空'].includes(op)
}
function pick() {
  picker.value?.open((path) => {
    if (bound.value) bound.value.path = path
    if (type.value === 'label' && draft.value?.key === 'value' && props.pen.sampleType) {
      const meta = Object.values(components[props.pen.sampleType].fields).find(
        (f) => f.path === path
      )
      if (meta?.type === 'number' && 'unit' in meta) {
        draft.value.unit = meta.unit
        draft.value.digits = meta.digits
      }
    }
  })
}
function addRow() {
  if (draft.value) draft.value.rows.push({ ...draft.value.rows[0], expected: '' })
}
let index = -1,
  timer: number | undefined
function clear() {
  clearInterval(timer)
  draft.value = undefined
  event.value = undefined
  trial.value = ''
  error.value = ''
}
function choose(key: string, existing?: Linkage) {
  draft.value = existing ? JSON.parse(JSON.stringify(existing)) : makeLink(type.value, key)
  if (!existing && draft.value && !props.fields.some((f) => f.path === draft.value?.path))
    draft.value.path = ''
  const start = performance.now()
  timer = window.setInterval(() => {
    const c = canvas.value?.getContext('2d'),
      r = draft.value
    if (!c || !r) return
    c.clearRect(0, 0, 310, 200)
    c.save()
    try {
      const w = def.value.width || 220,
        h = def.value.height || 10
      const rad = ((props.pen.rotate ?? 0) * Math.PI) / 180
      const cos = Math.abs(Math.cos(rad)),
        sin = Math.abs(Math.sin(rad))
      const scale = Math.min(266 / (w * cos + h * sin), 164 / (h * cos + w * sin))
      c.translate(155, 100)
      c.rotate(rad)
      c.scale(scale, scale)
      c.translate(-w / 2, -h / 2)
      const t = (performance.now() - start) / (1000 * (r.period || 1))
      const drive = ['speed', 'reverse'].includes(r.key)
      const motion = drive ? (props.pen.category === 1 ? 'flow' : 'spin') : r.key
      const phase =
        ((((r.reverse || (r.key === 'reverse' && result.value) ? -1 : 1) *
          t *
          (r.key === 'speed' ? Number(result.value) : 1)) %
          1) +
          1) %
        1
      const state = { [r.key]: result.value }
      const pen = {
        ...props.pen,
        x: 0,
        y: 0,
        width: w,
        height: h,
        phases: result.value || drive ? { [motion]: phase } : {},
        linkages: [r],
        lift: r.key === 'gate' && result.value ? Math.min(1, t % 2) : 0,
        deviceState: state,
        live: r.key === 'value' ? result.value : undefined,
        unit: r.key === 'value' ? r.unit : props.pen.unit,
        min: r.min,
        max: r.max,
        digits: r.digits < 0 ? undefined : r.digits
      }
      if (props.pen.category === 1)
        penDefines
          .find((d) => d.type === 'line')
          ?.draw(c, {
            ...pen,
            anchors: [
              { x: 0, y: 0 },
              { x: 220, y: 0 }
            ]
          })
      else draw(c, pen)
    } finally {
      c.restore()
    }
  }, 80)
}
function save() {
  try {
    if (draft.value) {
      const link = validateLink(type.value, draft.value)
      if (link.mode !== 'always' && !link.path) throw Error('请选择数据属性')
      emit('link', index, link)
    } else if (event.value) {
      if (!bound.value) event.value.path = ''
      emit('reaction', index, validateEvent(event.value))
    }
    box.value?.close()
  } catch (e) {
    error.value = (e as Error).message
  }
}
defineExpose({
  open(i = -1, events = false, initialKey?: string) {
    clear()
    index = i
    if (events) event.value = { ...(props.pen.reactions?.[i] ?? newEvent()) }
    else if (i >= 0) {
      const r = props.pen.linkages![i]
      choose(r.key, r)
    } else if (initialKey) choose(initialKey)
    box.value?.showModal()
  }
})
onBeforeUnmount(clear)
</script>
<template>
  <dialog ref="box" class="source-dialog rule-dialog" :aria-label="title" @close="clear">
    <div class="source-head"
      ><div
        ><h2>{{ title }}</h2
        ><small>{{ pen.name || '管线' }} · {{ sourceName }}</small></div
      ><button type="button" @click="box?.close()">取消</button></div
    >
    <template v-if="!draft && !event">
      <section v-for="group in choices" :key="group.label">
        <h3>{{ group.label }}</h3>
        <div class="effect-grid">
          <button
            v-for="key in group.keys"
            type="button"
            :key="key"
            class="scada-secondary"
            :disabled="!!used(key)"
            @click="choose(key)"
          >
            {{ effectName(type, key) }}<small>{{ used(key) || '＋' }}</small>
          </button></div
        >
      </section>
    </template>
    <form v-else @submit.prevent="save">
      <template v-if="event">
        <div class="pair">
          <label
            >触发方式<select v-model="event.when" aria-label="触发方式">
              <template v-for="(v, k) in eventNames" :key="k"
                ><option v-if="!['alarm', 'recover'].includes(k) || event.when === k" :value="k">{{
                  v
                }}</option></template
              >
            </select></label
          >
          <label
            >执行动作<select v-model="event.action" aria-label="执行动作"
              ><template v-for="(v, k) in actionNames" :key="k"
                ><option
                  v-if="
                    k !== 'simulate' ||
                    [
                      'switchTile',
                      'pushButton',
                      'actionTile',
                      'toggleIcon',
                      'roundRect',
                      'label',
                      'waterActuator'
                    ].includes(type)
                  "
                  :value="k"
                  >{{ v }}</option
                ></template
              ></select
            ></label
          >
        </div>
        <p v-if="event.action === 'simulate'"
          >仅预览时模拟{{
            ['switchTile', 'toggleIcon', 'pushButton'].includes(type) ? '开关切换' : '水阀开度'
          }}，退出后复原，不发送设备指令。</p
        >
        <BindingField
          v-else-if="event.action === 'host'"
          label="业务标识"
          help-title="如何监听业务事件"
        >
          <template #default="{ id }">
            <input
              :id="id"
              maxlength="128"
              v-model.trim="event.message"
              placeholder="例如 pump.history"
            />
          </template>
          <template #help>
            <p>
              填写与业务系统约定的动作标识，无需加引号。例如填写
              <code>{{ event.message || 'pump.history' }}</code>，保存图纸后，{{ eventNames[event.when] }}时
              SDK 会通过 <code>event.key</code> 返回这个字符串。
            </p>
            <p><strong>JavaScript SDK</strong>　将图纸 <code>drawing</code> 渲染到容器 <code>root</code> 时注册回调。</p>
            <pre>
import { render } from 'qb-scada/runtime'

function handleAction(event) {
  if (event.key !== {{ JSON.stringify(event.message || 'pump.history') }}) return
  console.log(event.deviceId, event.id, event.value, event.unit)
}

const view = await render(root, drawing, { onAction: handleAction })</pre>
            <p>
              <strong>Vue</strong>　也可在 <code>ScadaRenderer</code> 或预览模式的
              <code>ScadaDesigner</code> 上绑定 <code>@action="handleAction"</code>。两种方式任选其一。
            </p>
            <p>
              <strong>回调数据</strong>　<code>event.when</code> 表示触发方式，本例为
              <code>{{ event.when }}</code>。用 <code>deviceId</code> 区分设备（可能为空），
              用 <code>id</code> 区分图元。<code>value</code> 是当前读数（可能为 <code>null</code>），
              <code>unit</code> 是单位。
            </p>
            <p v-if="bound">用 <code>event.attributeValue</code> 读取触发事件的属性值。</p>
          </template>
        </BindingField>
        <label v-else-if="event.action === 'message'">
          提示文字<input maxlength="128" v-model.trim="event.message" />
        </label>
      </template>
      <template v-if="draft">
        <label v-if="modes.length > 1"
          >驱动方式<select aria-label="驱动方式" v-model="draft.mode">
            <option v-for="mode in modes" :key="mode" :value="mode">{{ modeText[mode] }}</option>
          </select></label
        >
      </template>
      <template v-if="bound">
        <BindingField label="数据属性" v-slot="{ id }">
          <div class="pick-row"
            ><input
              :id="id"
              v-model.trim="bound.path"
              maxlength="512"
              required
              placeholder="填写 JSONPath 或选择字段"
            />
            <button type="button" class="scada-secondary" @click="pick">选择属性</button></div
          >
        </BindingField>
        <p class="sample-line">样本值　{{ sampleText }}</p>
      </template>
      <template v-if="event && bound">
        <div class="pair" v-if="event.when !== 'change'">
          <label
            >比较<select v-model="event.op"
              ><option v-for="op in comparisons" :key="op">{{ op }}</option></select
            ></label
          >
          <label
            >目标值<input
              maxlength="128"
              :disabled="noExpected(event.op)"
              v-model.trim="event.expected"
          /></label>
        </div>
        <p>仅在属性发生相应变化时触发。首次收数与超时恢复首帧不触发。</p>
      </template>
      <template v-if="draft">
        <template v-if="draft.mode === 'match'">
          <div class="row mapping-head"
            ><b>按顺序匹配</b
            ><button
              type="button"
              class="scada-secondary"
              :disabled="draft.rows.length >= 24"
              @click="addRow"
              >＋ 添加条件</button
            ></div
          >
          <div class="map-row" v-for="(row, i) in draft.rows" :key="i">
            <select v-model="row.op" :aria-label="'比较 ' + (i + 1)"
              ><option v-for="op in comparisons" :key="op">{{ op }}</option></select
            >
            <input
              :aria-label="'目标值 ' + (i + 1)"
              maxlength="128"
              placeholder="目标值"
              :disabled="noExpected(row.op)"
              v-model.trim="row.expected"
            />
            <span>→</span>
            <input
              v-if="['color', 'text'].includes(kind)"
              :type="kind === 'color' ? 'color' : 'text'"
              maxlength="128"
              v-model="row.output"
              :aria-label="'匹配结果 ' + (i + 1)"
            />
            <select v-else v-model="row.output" :aria-label="'匹配结果 ' + (i + 1)"
              ><option value="1">{{ labels[0] }}</option
              ><option value="0">{{ labels[1] }}</option></select
            >
            <button
              type="button"
              title="上移"
              :disabled="!i"
              @click="draft.rows.splice(i - 1, 0, ...draft.rows.splice(i, 1))"
              >↑</button
            >
            <button
              type="button"
              title="删除条件"
              :disabled="draft.rows.length === 1"
              @click="draft.rows.splice(i, 1)"
              >×</button
            >
          </div>
          <label
            >其他值
            <input
              v-if="['color', 'text'].includes(kind)"
              :type="kind === 'color' ? 'color' : 'text'"
              maxlength="128"
              v-model="draft.fallback"
            />
            <select v-else v-model="draft.fallback"
              ><option value="1">{{ labels[0] }}</option
              ><option value="0">{{ labels[1] }}</option></select
            >
          </label>
          <p>从上到下匹配第一条符合的条件。文本直接填写 OPEN 或 true，无需引号。</p>
        </template>
        <template v-if="kind === 'range' || kind === 'value'">
          <div class="pair"
            ><label
              >数据下限<input type="number" step="any" required v-model.number="draft.min" /></label
            ><label
              >数据上限<input type="number" step="any" required v-model.number="draft.max" /></label
          ></div>
          <div class="pair" v-if="kind === 'range'"
            ><label
              >输出起点 {{ suffix
              }}<input type="number" step="any" required v-model.number="draft.start" /></label
            ><label
              >输出终点 {{ suffix
              }}<input type="number" step="any" required v-model.number="draft.end" /></label
          ></div>
          <template v-else>
            <div class="pair"
              ><label>单位<input maxlength="32" v-model="draft.unit" /></label
              ><label
                >小数位<select aria-label="小数位" v-model.number="draft.digits"
                  ><option :value="-1">自动</option
                  ><option v-for="n in 7" :key="n">{{ n - 1 }}</option></select
                ></label
              ></div
            >
            <details
              ><summary>换算与缺省值</summary>
              <div class="pair"
                ><label
                  >倍率<input
                    type="number"
                    required
                    step="any"
                    v-model.number="draft.factor" /></label
                ><label
                  >偏移<input
                    type="number"
                    required
                    step="any"
                    v-model.number="draft.bias" /></label
              ></div>
              <label>无数据文本<input maxlength="32" v-model="draft.empty" /></label
            ></details>
          </template>
        </template>
        <div class="pair" v-if="kind === 'motion' || draft.key === 'gate'">
          <label
            >{{ draft.key === 'gate' ? '升降时长（秒）' : '周期（秒）'
            }}<input
              required
              type="number"
              min="0.3"
              max="60"
              step="0.1"
              v-model.number="draft.period"
          /></label>
          <label v-if="['spin', 'flow', 'rotate'].includes(draft.key)"
            >反向运行<input type="checkbox" v-model="draft.reverse"
          /></label>
          <label v-if="draft.key === 'halo'"
            >光环颜色<input type="color" v-model="draft.color"
          /></label>
          <label v-if="['pulse', 'float'].includes(draft.key)"
            >幅度（%）<input type="number" min="0" max="100" v-model.number="draft.amount"
          /></label>
        </div>
        <div class="effect-preview">
          <canvas ref="canvas" width="310" height="200"></canvas>
          <div
            ><b>效果预览</b>
            <label v-if="bound"
              >试填值<input placeholder="默认使用样本" v-model="trial" maxlength="128"
            /></label>
            <p>{{ previewText }}</p></div
          >
        </div>
      </template>
      <p role="alert" v-if="error">{{ error }}</p>
      <div class="row"
        ><button type="button" class="scada-secondary" @click="box?.close()">取消</button
        ><button class="primary">保存{{ event ? '事件' : '联动' }}</button></div
      >
    </form>
    <FieldPicker ref="picker" :fields="fields" :title="sourceName" />
  </dialog>
</template>
