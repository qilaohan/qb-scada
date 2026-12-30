<script setup lang="ts">
import type { Source } from './source'
import type { SymbolPen } from '../scene/scene'
import { ref, shallowRef, computed, watch, onBeforeUnmount, nextTick } from 'vue'
import RequestParams from './RequestParams.vue'
import BindingField from './BindingField.vue'
import { simulate } from '../devices/components.js'
import { hasBinding } from '../automation/behavior'
import { deviceToken, devicePath, instantiateSource, usesDevice, httpRequest } from './source'
import { checkPath } from './path.js'
import { lockLocal } from '../scene/vault'
import { Delete, Plus } from '@element-plus/icons-vue'
import { generateUUID } from '../id'
import {
  defaultId,
  defaultSource,
  resolveSource,
  sourceConfig,
  sourceList,
  subscribeSources,
  discoverPaths,
  readPoint
} from './source'

const props = defineProps<{ storageKey: string; sources: Source[]; pens: SymbolPen[] }>()
const emit = defineEmits<{
  apply: [config: Source, target?: string, externalId?: string]
  remove: [id: string]
}>()
const modal = ref<HTMLDialogElement>()
const sampleBox = ref<HTMLElement>()
const draft = ref(defaultSource()),
  inline = shallowRef<SymbolPen>(),
  editing = ref(false)
const existing = computed(() => props.sources.some((s) => s.id === draft.value.id))
const testId = ref('')
const point = ref(''),
  error = ref(''),
  sampleStatus = ref(''),
  keys = ref<string[]>([]),
  sample = shallowRef<unknown>()
const tab = ref('查询参数')
function authChanged() {
  if (draft.value.auth === 'huafa') draft.value.method = 'POST'
}
const tabs = computed(() =>
  draft.value.type === 'WebSocket'
    ? ['查询参数', '订阅消息']
    : ['查询参数', '认证', '请求头', ...(draft.value.method === 'POST' ? ['请求体'] : [])]
)
watch(
  () => draft.value.type,
  () => (tab.value = '查询参数')
)
watch(
  () => draft.value.method,
  () => {
    if (!tabs.value.includes(tab.value)) tab.value = '查询参数'
  }
)
const sampleValue = computed(() => {
  try {
    checkPath(point.value)
    const v = readPoint(sample.value, devicePath(point.value, testId.value))
    return v === undefined ? '未匹配唯一数值，请检查路径、类型和筛选条件' : '样本取值 · ' + v
  } catch {
    return '路径格式错误，请使用 JSONPath'
  }
})
const testing = ref(false),
  saving = ref(false)
let closeTest: (() => void) | undefined, timer: number
const refs = (id: string) =>
  props.pens.filter((p) => (p.sourceId ?? defaultId) === id && hasBinding(p)).length
const needsAuth = (s: Source) => s.requiresAuth && !s.username && !s.password
function stop() {
  testing.value = false
  clearTimeout(timer)
  closeTest?.()
  closeTest = undefined
}
function clearSample() {
  stop()
  sample.value = undefined
  keys.value = []
  sampleStatus.value = ''
  error.value = ''
}
watch(draft, clearSample, { deep: true, flush: 'sync' })
watch(testId, clearSample, { flush: 'sync' })
function reset() {
  inline.value = undefined
  editing.value = false
  draft.value = defaultSource()
  clearSample()
}
function cancel() {
  if (saving.value) return
  if (!editing.value || inline.value) modal.value?.close()
  reset()
}
function edit(s: Source) {
  tab.value = '查询参数'
  point.value = ''
  testId.value = inline.value?.externalId ?? ''
  const { url, root, topic } = s.deviceId && !usesDevice(s) ? resolveSource(s) : s
  draft.value = {
    ...s,
    url,
    root,
    topic,
    sealed: undefined,
    deviceId: s.filterPath ? s.deviceId : '',
    params: s.params.map((p) => ({ ...p })),
    headers: s.headers.map((p) => ({ ...p }))
  }
  editing.value = true
}
function create(base?: Source) {
  edit({
    ...(base ?? defaultSource()),
    id: generateUUID(),
    name: base ? base.name.slice(0, 43) + ' 副本' : '',
    username: '',
    password: '',
    appSecret: '',
    blocked: false
  })
  point.value = ''
}
function remove(s: Source) {
  const used = props.pens.filter((p) => p.sourceId === s.id)
  if (used.length) {
    error.value =
      '请先为以下图元切换数据源或删除图元：' +
      used
        .slice(0, 4)
        .map((p) => p.name || '管线')
        .join('、')
    return
  }
  if (confirm('删除数据源「' + s.name + '」？')) {
    error.value = ''
    emit('remove', s.id)
  }
}
function config() {
  return sourceConfig({ ...draft.value, blocked: false, requiresAuth: false }, true)
}
function test() {
  if (testing.value) {
    stop()
    sampleStatus.value = '测试已停止'
    return
  }
  clearSample()
  try {
    const s = instantiateSource(config(), testId.value)
    const resolved = resolveSource(s)
    if (s.type === 'HTTP') httpRequest(resolved)
    testing.value = true
    // 模拟数据首帧为同步回调，在订阅句柄赋值完成后再关闭。
    closeTest = subscribeSources(
      [s],
      (_, data) => {
        if (!testing.value) return
        if (s.type === '模拟数据' && inline.value) data = simulate(inline.value)
        const found = new Set<string>()
        discoverPaths(data, found)
        keys.value = [...found]
        sample.value = data
        sampleStatus.value = found.size
          ? '已收到样本 · ' + found.size + ' 个点位'
          : '未发现数值点位，请检查根路径'
        testing.value = false
        queueMicrotask(stop)
        void nextTick(() => sampleBox.value?.scrollIntoView({ block: 'center' }))
      },
      (_, state) => {
        if (!testing.value) return
        sampleStatus.value = state
        if (/^(HTTP |华发接口|签名失败)/.test(state)) stop()
      }
    )
    timer = window.setTimeout(() => {
      stop()
      sampleStatus.value = '测试超时，请核对地址、设备和数据路径'
    }, 15000)
  } catch (e) {
    stop()
    error.value = (e as Error).message
  }
}
async function apply() {
  if (saving.value) return
  stop()
  saving.value = true
  try {
    const s = config()
    sourceList([...props.sources.filter((x) => x.id !== s.id), s], true)
    if (inline.value) {
      resolveSource(instantiateSource(s, testId.value))
    }
    if (s.type !== '模拟数据') s.sealed = await lockLocal(s, props.storageKey)
    emit('apply', s, inline.value?.id, testId.value)
    saving.value = false
    cancel()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    saving.value = false
  }
}
defineExpose({
  open(pen?: SymbolPen) {
    reset()
    if (pen) {
      inline.value = pen
      create()
    }
    modal.value?.showModal()
  }
})
onBeforeUnmount(stop)
</script>
<template>
  <dialog
    ref="modal"
    class="source-dialog source-manager"
    :class="{ configuring: editing }"
    aria-labelledby="source-heading"
    @close="reset"
    @cancel.prevent="cancel"
  >
    <div class="source-head">
      <div>
        <h2 id="source-heading">{{
          !editing
            ? '图纸数据源'
            : inline
              ? '新建数据源并绑定'
              : existing
                ? '编辑数据源'
                : '新建数据源'
        }}</h2>
        <small>{{
          !editing
            ? '按设备或平台命名，多个组件可共用同一来源。'
            : inline
              ? '保存到本图纸，并绑定至 ' + inline.name
              : existing
                ? '修改将同步影响 ' + refs(draft.id) + ' 个已绑定图元。'
                : '保存后，在组件的数据页选择此来源。'
        }}</small>
      </div>
      <button type="button" v-if="!editing" class="primary" @click="create()"
        ><Plus />新增数据源</button
      >
    </div>
    <template v-if="!editing">
      <div class="source-list">
        <div class="source-entry" v-for="s in sources" :key="s.id">
          <div
            ><b>{{ s.name }}</b
            ><span v-if="s.id === defaultId">默认</span>
            <small
              >{{ s.type }} {{ s.type === 'HTTP' ? ' · ' + s.method : '' }} ·
              {{ refs(s.id) }} 个绑定</small
            >
            <small v-if="s.blocked || needsAuth(s)" class="attention">{{
              s.blocked ? '请检查地址，编辑确认后启用' : '请编辑并补填本次连接凭据'
            }}</small>
          </div>
          <div class="row">
            <button class="scada-secondary" @click="edit(s)">编辑</button>
            <button class="scada-secondary" @click="create(s)">复制</button>
            <button title="删除数据源" :disabled="s.id === defaultId" @click="remove(s)"
              ><Delete
            /></button>
          </div>
        </div>
      </div>
      <p>预览只连接已绑定点位的数据源。默认源供新图元和旧图纸使用，可编辑，不能删除。</p>
      <p role="alert" v-if="error">{{ error }}</p>
      <div class="row"><button class="scada-secondary" @click="modal?.close()">完成</button></div>
    </template>
    <form v-else @submit.prevent="apply"
      ><fieldset :disabled="saving">
        <div class="pair">
          <label
            >数据源名称<input
              required
              maxlength="48"
              v-model.trim="draft.name"
              placeholder="如 A 设备"
          /></label>
          <label
            >监听方式<select v-model="draft.type"
              ><option v-for="t in ['模拟数据', 'HTTP', 'WebSocket', 'MQTT']" :key="t">{{
                t
              }}</option></select
            ></label
          >
        </div>
        <template v-if="draft.type !== '模拟数据'">
          <div class="request-address">
            <select v-if="draft.type === 'HTTP'" aria-label="请求方式" v-model="draft.method"
              ><option>GET</option
              ><option>POST</option></select
            >
            <input
              required
              maxlength="2048"
              aria-label="平台地址"
              v-model.trim="draft.url"
              :placeholder="
                draft.type === 'HTTP'
                  ? 'https://iot.example.com/telemetry'
                  : 'wss://iot.example.com/stream'
              "
            />
          </div>
          <p
            >按组件传参可填写 <code>{{ deviceToken }}</code
            >，例如
            {{
              draft.type === 'MQTT'
                ? 'park/' + deviceToken + '/state'
                : draft.type === 'HTTP'
                  ? '{"deviceIds":["' + deviceToken + '"]}'
                  : '{"subscribe":"' + deviceToken + '"}'
            }}。预览时取组件的外部设备 ID。</p
          >
          <template v-if="draft.type === 'MQTT'">
            <label
              >订阅主题<input
                required
                maxlength="512"
                v-model.trim="draft.topic"
                placeholder="building/AHU-01/state"
            /></label>
            <div class="pair">
              <label
                >客户端 ID<input v-model.trim="draft.clientId" placeholder="留空自动生成"
              /></label>
              <label
                >QoS<select v-model.number="draft.qos"
                  ><option>0</option
                  ><option>1</option
                  ><option>2</option></select
                ></label
              >
            </div>
          </template>
          <div v-else class="request-tabs">
            <button
              v-for="t in tabs"
              type="button"
              :key="t"
              :class="{ chosen: tab === t }"
              @click="tab = t"
              >{{ t }}</button
            >
          </div>
          <RequestParams
            v-if="draft.type !== 'MQTT' && tab === '查询参数'"
            label="查询参数"
            :rows="draft.params"
          />
          <RequestParams
            v-if="draft.type === 'HTTP' && tab === '请求头'"
            label="请求头"
            :rows="draft.headers"
          />
          <template v-if="draft.type === 'HTTP' && tab === '认证'">
            <label
              >认证方式<select aria-label="认证方式" v-model="draft.auth" @change="authChanged">
                <option value="none">无认证</option
                ><option value="bearer">Bearer Token</option
                ><option value="basic">Basic Auth</option>
                <option value="header">API Key · 请求头</option
                ><option value="query">API Key · 查询参数</option>
                <option value="huafa">华发综合管理系统 · HMAC-SHA1</option></select
              ></label
            >
            <template v-if="draft.auth === 'huafa'">
              <div class="pair">
                <label
                  >AppID<input
                    v-model.trim="draft.appId"
                    maxlength="128"
                    autocomplete="off"
                    placeholder="平台分配的应用 ID"
                /></label>
                <label
                  >AppSecret<input
                    v-model="draft.appSecret"
                    type="password"
                    autocomplete="new-password"
                    placeholder="平台分配的密钥"
                /></label>
              </div>
              <label
                >时间戳格式<select v-model="draft.timestampFormat">
                  <option value="millis">13 位毫秒时间戳（V1.3）</option>
                  <option value="java">日期时间（Java 示例 · 北京时间）</option>
                </select></label
              >
              <p
                >每次请求自动生成 appid、timestamp、sign
                请求头。请校准本机时间，并在「请求体」中按接口要求填写 JSON。</p
              >
            </template>
            <label v-if="['header', 'query'].includes(draft.auth)"
              >参数名称<input v-model.trim="draft.keyName"
            /></label>
            <label v-if="['header', 'query', 'bearer'].includes(draft.auth)"
              >令牌或密钥<input autocomplete="new-password" type="password" v-model="draft.token"
            /></label>
            <p v-if="draft.auth === 'query'">查询参数可能进入服务端访问日志，优先使用请求头。</p>
          </template>
          <div
            class="pair"
            v-if="
              draft.type === 'MQTT' ||
              (draft.type === 'HTTP' && tab === '认证' && draft.auth === 'basic')
            "
          >
            <label>用户名<input autocomplete="off" v-model="draft.username" /></label>
            <label
              >密码<input type="password" autocomplete="new-password" v-model="draft.password"
            /></label>
          </div>
          <template v-if="draft.type === 'HTTP' && tab === '请求体'">
            <label
              >内容格式<select v-model="draft.bodyType"
                ><option value="json">JSON</option
                ><option value="form">表单 URL 编码</option
                ><option value="text">纯文本</option></select
              ></label
            >
            <textarea
              v-model="draft.body"
              maxlength="65536"
              aria-label="请求体"
              :placeholder="
                draft.auth === 'huafa' && draft.bodyType === 'json'
                  ? '{&quot;deviceIds&quot;:[&quot;设备 ID&quot;]}'
                  : draft.bodyType === 'json'
                    ? '{&quot;equipmentNo&quot;:&quot;A01&quot;}'
                    : 'equipmentNo=A01&amp;area=B'
              "
            ></textarea>
          </template>
          <template v-if="draft.type === 'WebSocket' && tab === '订阅消息'">
            <textarea
              aria-label="订阅消息"
              v-model="draft.subscribe"
              maxlength="65536"
              placeholder="例如订阅频道的 JSON 消息"
            ></textarea>
            <p>连接和重连后发送一次原始文本。平台主动推送时留空。</p>
          </template>
          <p v-if="draft.type === 'HTTP' && draft.method === 'POST'" class="attention"
            >只填写只读查询接口。测试会真实发送请求，预览时定时重复调用。</p
          >
          <div class="pair">
            <label v-if="draft.type === 'HTTP'"
              >轮询周期（秒）<input v-model.number="draft.interval" type="number" required min="1"
            /></label>
            <label
              >失效时间（秒）<input
                v-model.number="draft.timeout"
                type="number"
                required
                min="2"
                max="3600"
            /></label>
          </div>
          <BindingField label="数据根路径" v-slot="{ id }"
            ><input
              :id="id"
              v-model.trim="draft.root"
              maxlength="512"
              placeholder="可留空，如 $.data"
          /></BindingField>
          <details :open="!!draft.filterPath"
            ><summary>报文筛选（可选）</summary>
            <div class="pair"
              ><BindingField label="匹配路径" v-slot="{ id }"
                ><input :id="id" v-model.trim="draft.filterPath" placeholder="如 $.channel"
              /></BindingField>
              <label>匹配值<input v-model.trim="draft.deviceId" placeholder="如 A01" /></label
            ></div>
            <p>先按原始报文的字段值筛选，再提取根路径。清空两项即可取消筛选。</p>
          </details>
          <p>连接配置在本机加密保存。导出含外部连接的图纸需设置口令。</p>
        </template>
        <label v-if="usesDevice(draft) || point.includes(deviceToken)">
          {{ inline ? '外部设备 ID' : '测试设备 ID'
          }}<input
            v-model.trim="testId"
            maxlength="128"
            :placeholder="inline ? '保存至当前组件' : '仅用于测试，不写入数据源'"
          />
        </label>
        <p v-if="draft.type === '模拟数据' && !inline"
          >每个组件使用自己的模拟数据结构。在组件的「数据」页查看或编辑示例。</p
        >
        <div v-else class="sample-box" ref="sampleBox">
          <div class="row"
            ><small>{{ sampleStatus || '读取一条样本，检查连接和可用点位。' }}</small
            ><button class="scada-secondary" type="button" @click="test">{{
              testing ? '停止测试' : '测试连接'
            }}</button></div
          >
          <div v-if="keys.length" class="sample-keys">
            <button
              v-for="k in keys"
              type="button"
              :key="k"
              :class="{ chosen: point === k }"
              @click="point = k"
              >{{ k }} · {{ readPoint(sample, k) }}</button
            >
          </div>
        </div>
        <BindingField v-if="sample !== undefined" label="试取点位" v-slot="{ id }"
          ><input
            :id="id"
            v-model.trim="point"
            maxlength="512"
            placeholder="$.data.list[?(@.code == 'A01')].num"
        /></BindingField>
        <p v-if="inline">保存后，在组件的「联动」和「事件」页选择设备属性。</p>
        <p v-if="point && sample !== undefined">{{ sampleValue }}</p>
        <p role="alert" v-if="error">{{ error }}</p>
        <div class="row"
          ><button type="button" @click="cancel">取消</button
          ><button class="primary">{{
            inline ? '保存并绑定' : draft.blocked ? '确认并启用' : '保存数据源'
          }}</button></div
        >
      </fieldset></form
    >
  </dialog>
</template>
