import test from 'node:test'
import assert from 'node:assert/strict'
import {
  defaultSource,
  sourceConfig,
  sourceList,
  resolveSource,
  subscribeSources,
  payload
} from '../data/source.ts'

const a = {
  ...defaultSource(),
  id: 'a',
  name: '楼栋 A',
  deviceId: 'AHU-01',
  type: 'HTTP',
  url: 'https://example.org/state?id={deviceId}'
}
test('旧图纸默认源，名称和引用编号必须唯一，连接凭据不进入图纸', () => {
  const d = defaultSource()
  assert.deepEqual(sourceList(), [d])
  assert.throws(() => sourceList([d, a, { ...a, id: 'b' }]))
  assert.throws(() => sourceList([d, a, { ...a, name: 'b' }]))
  assert.throws(() => sourceList([a]))
  const mqtt = {
    ...a,
    type: 'MQTT',
    topic: 'site/{deviceId}/state',
    url: 'wss://example.org/mqtt',
    username: 'alice',
    password: 'private',
    script: 'bad'
  }
  const safe = sourceConfig(mqtt)
  assert.equal(safe.requiresAuth, true)
  assert.equal(safe.username, '')
  assert.equal(safe.password, '')
  assert.equal(safe.script, undefined)
  assert.equal(resolveSource(safe).topic, 'site/AHU-01/state')
  assert.throws(() => sourceConfig({ ...a, url: a.url + '&token=private' }))
})
test('设备参数用于路径、查询参数和聚合数据的根路径，防止静默忽略 ID', () => {
  assert.equal(
    resolveSource({ ...a, deviceId: 'A & B' }).url,
    'https://example.org/state?id=A%20%26%20B'
  )
  assert.throws(() => sourceConfig({ ...a, deviceId: '' }))
  assert.throws(() => sourceConfig({ ...a, url: 'https://example.org/all' }))
  assert.throws(() => sourceConfig({ ...a, url: 'https://{deviceId}.example.org/' }))
  const s = resolveSource({ ...a, url: 'https://example.org/all', root: 'devices.{deviceId}' })
  assert.deepEqual(payload(s, { devices: { 'AHU-01': { v: false } } }), { v: false })
  assert.equal(payload(s, { devices: { other: { v: true } } }), undefined)
})
test('同一个推送流只建一条连接，按设备字段隔离点位，退出后忽略迟到报文', (t) => {
  const sockets = [],
    data = [],
    states = []
  const original = globalThis.WebSocket
  globalThis.window = { clearTimeout }
  globalThis.WebSocket = class {
    constructor() {
      sockets.push(this)
    }
    close() {
      this.closed = true
    }
  }
  t.after(() => {
    globalThis.WebSocket = original
    delete globalThis.window
  })
  const ws = {
    ...a,
    type: 'WebSocket',
    url: 'wss://example.org/all',
    filterPath: 'meta.id',
    root: 'data',
    deviceId: '1'
  }
  const stop = subscribeSources(
    [
      ws,
      { ...ws, id: 'b', deviceId: '2' },
      { ...ws, id: 'disabled', blocked: true },
      { ...ws, id: 'auth', requiresAuth: true }
    ],
    (id, d) => data.push([id, d.temp]),
    (id, state) => states.push([id, state])
  )
  assert.equal(sockets.length, 1)
  const send = (id, temp) =>
    sockets[0].onmessage({ data: JSON.stringify({ meta: { id }, data: { temp } }) })
  send(2, 27)
  send('1', 0)
  send(3, 40)
  send(null, 50)
  stop()
  send(2, 60)
  assert.equal(sockets[0].closed, true)
  assert.deepEqual(data, [
    ['b', 27],
    ['a', 0]
  ])
  assert.deepEqual(states.slice(0, 2), [
    ['disabled', '待确认'],
    ['auth', '待填凭据']
  ])
})
