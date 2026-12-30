import assert from 'node:assert/strict'
import test from 'node:test'
import { discoverPaths, defaultSource, listen, readPoint, validateSource } from '../data/source.ts'

test('点位读取保留零和布尔值，只读取 JSON 自有字段', () => {
  const message = { data: [{ level: '75.2', running: false, output: 0 }] }
  assert.equal(readPoint(message, 'data.0.level'), 75.2)
  assert.equal(readPoint(message, 'data.0.running'), 0)
  assert.equal(readPoint(message, 'data.0.output'), 0)
  assert.equal(readPoint(Object.create({ value: 99 }), 'value'), undefined)
  for (const value of [null, '', ' ', 'NaN', 'Infinity', [], {}]) {
    assert.equal(readPoint({ value }, 'value'), undefined)
  }
})

test('仅允许约定的协议，MQTT 必须配置主题且通过 WebSocket 接入', () => {
  const config = { ...defaultSource(), type: 'MQTT', url: 'wss://example.org/mqtt' }
  assert.throws(() => validateSource(config))
  config.topic = 'pump/1'
  validateSource(config)
  for (const url of [
    'mqtt://example.org',
    'ws://user:password@example.org',
    'https://example.org'
  ]) {
    assert.throws(() => validateSource({ ...config, url }))
  }
  assert.throws(() =>
    validateSource({ ...config, type: 'HTTP', url: 'https://example.org', interval: 16 })
  )
})

test('退出预览后，迟到的 HTTP 响应不再更新画面或重启轮询', async (t) => {
  const response = Promise.withResolvers()
  const updates = []
  const states = []
  t.mock.method(globalThis, 'fetch', () => response.promise)
  globalThis.window = { clearTimeout, setTimeout }
  t.after(() => {
    delete globalThis.window
  })
  const stop = listen(
    { ...defaultSource(), type: 'HTTP', url: 'https://example.org' },
    (data) => updates.push(data),
    (state) => states.push(state)
  )
  stop()
  response.resolve(new Response('{"level":90}'))
  await new Promise((resolve) => setImmediate(resolve))
  assert.deepEqual(updates, [])
  assert.deepEqual(states, ['连接中'])
})

test('发现嵌套点位和分批消息，跳过不可绑定字段并限制数量', () => {
  const keys = new Set()
  discoverPaths(
    { active: false, data: [{ pressure: '0.43', msg: 'message', x: null }], 'a.b': 1 },
    keys
  )
  discoverPaths({ active: true, flow: 0 }, keys)
  assert.deepEqual([...keys], ['active', 'data.0.pressure', 'flow'])
  discoverPaths(Array(1000).fill(1), keys)
  assert.equal(keys.size, 200)
})
