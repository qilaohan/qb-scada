import test from 'node:test'
import assert from 'node:assert/strict'
import {
  defaultSource,
  sourceConfig,
  instantiateSource,
  devicePath,
  resolveSource,
  requestUrl,
  readPoint,
  payload,
  subscribeSources
} from '../data/source.ts'
import { behavior, deviceReader, makeRule, shouldMove, hasBinding } from '../automation/behavior.ts'

const token = '${deviceId}'
const http = {
  ...defaultSource(),
  type: 'HTTP',
  method: 'POST',
  url: 'https://example.org/api/' + token,
  body: '{"deviceIds":["${deviceId}"]}',
  params: [{ name: 'unit', value: token }],
  headers: [{ name: 'X-Unit', value: token }]
}
test('不同设备独立展开 HTTP 地址、参数、请求头及 JSON，模板不变', () => {
  const template = sourceConfig(http, true)
  const id = '北门 & "A"',
    device = resolveSource(instantiateSource(template, id))
  assert.deepEqual(JSON.parse(device.body).deviceIds, [id])
  assert.equal(new URL(requestUrl(device)).searchParams.get('unit'), id)
  assert.equal(device.url, 'https://example.org/api/' + encodeURIComponent(id))
  assert.equal(device.headers[0].value, id)
  assert.equal(instantiateSource(template, 'B').body, '{"deviceIds":["B"]}')
  assert.equal(template.headers[0].value, token)
  assert.throws(() => instantiateSource(template, ''))
  assert.throws(() =>
    sourceConfig({ ...http, url: 'https://' + token + '.example.org/state' }, true)
  )
  assert.throws(() => instantiateSource({ ...http, topic: token }, 'a/#'))
})
test('按设备 ID 从聚合结果筛选根路径、名称和点位，保持长 ID 精度', () => {
  const id = '1000000000000000001',
    data = {
      data: [
        { id: '0', v: 5 },
        { id, name: '入口', v: 0 }
      ]
    }
  const root = "$.data[?(@.id == '${deviceId}')]"
  const cfg = sourceConfig({ ...http, root }, true)
  assert.equal(payload(instantiateSource(cfg, id), data).name, '入口')
  assert.equal(readPoint(data, devicePath(root + '.v', id)), 0)
  assert.throws(() => devicePath(root, "a' || @.x"))
})
test('按设备展开 MQTT 主题、WebSocket 订阅消息，报文筛选复用传输', (t) => {
  const mqtt = sourceConfig(
    {
      ...defaultSource(),
      type: 'MQTT',
      url: 'wss://example.org/broker',
      topic: 'park/' + token + '/state'
    },
    true
  )
  assert.equal(instantiateSource(mqtt, 'gate1').topic, 'park/gate1/state')
  const ws = sourceConfig(
    {
      ...defaultSource(),
      type: 'WebSocket',
      url: 'wss://example.org/feed',
      subscribe: '{"id":"${deviceId}"}'
    },
    true
  )
  assert.deepEqual(JSON.parse(instantiateSource(ws, 'A').subscribe), { id: 'A' })
  const origin = globalThis.WebSocket,
    sockets = [],
    received = []
  globalThis.WebSocket = class {
    constructor() {
      sockets.push(this)
    }
    close() {}
  }
  globalThis.window = { clearTimeout }
  t.after(() => {
    globalThis.WebSocket = origin
    delete globalThis.window
  })
  const configs = ['A', 'B'].map((id) =>
    instantiateSource({ ...ws, id, subscribe: '', deviceId: token, filterPath: '$.id' }, id)
  )
  const stop = subscribeSources(
    configs,
    (id, v) => received.push([id, v.id]),
    () => {}
  )
  assert.equal(sockets.length, 1)
  sockets[0].onmessage({ data: '{"id":"B"}' })
  assert.deepEqual(received, [['B', 'B']])
  stop()
})
test('闸杆、指示灯、动效及名称独立采样和过期，没有主点位也能绑定', () => {
  const rules = [
    { ...makeRule('gate'), path: 'door', expected: 'OPEN' },
    { ...makeRule('indicator'), path: 'connected', expected: 'true' },
    { ...makeRule('play'), path: 'n', op: '>=', expected: '3' }
  ]
  const b = behavior({ motion: 'pulse', rules, namePath: 'name' }, 'barrier')
  assert.ok(hasBinding(b))
  const read = deviceReader(b.namePath, b.rules, 1000)
  const a = read({ door: 'OPEN', connected: false, n: 3, name: '北门' }, 1000)
  assert.deepEqual(a, { gate: true, indicator: '#dc4545', name: '北门', play: true })
  assert.ok(shouldMove({ ...b, deviceState: a }, null))
  const partial = read({ connected: true }, 1700)
  assert.equal(partial.gate, true)
  assert.deepEqual(read({}, 2010), { gate: null, indicator: '#10b981', play: null })
  assert.deepEqual(read(undefined, 2020, true), { gate: null, indicator: null, play: null })
  assert.equal(read({ door: 'CLOSED' }, 2050).gate, false)
  assert.throws(() => behavior({ rules }, 'pump'))
  assert.throws(() => behavior({ rules: [rules[1], rules[1]] }, 'lamp'))
  assert.throws(() => behavior({ rules: [{ ...rules[0], path: '$..open' }] }, 'barrier'))
})
