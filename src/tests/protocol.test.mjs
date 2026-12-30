import assert from 'node:assert/strict'
import test from 'node:test'
import {
  readPoint,
  sourceConfig,
  defaultSource,
  httpRequest,
  signHuafa,
  requestUrl,
  subscribeSources
} from '../data/source.ts'
import { lockFile, unlockFile } from '../scene/vault.ts'
import { checkPath } from '../data/path.js'
import { createHmac } from 'node:crypto'

const gateway = {
  ...defaultSource(),
  type: 'HTTP',
  method: 'POST',
  auth: 'huafa',
  url: 'https://example.org/api/open-api/device/properties',
  appId: 'monitor-2',
  appSecret: '测试密钥-123',
  body: '{"deviceIds":["1000000000000000001"]}'
}
test('华发 V1.3 和 Java 时间格式使用同一时间戳签名并发送，保留 JSON 和自定义请求头', async () => {
  const now = Date.UTC(2026, 0, 1, 16, 4, 5)
  for (const [format, ms, expected] of [
    ['millis', 1, String(now + 1)],
    ['java', 0, '2026-01-02 00:04:05.0'],
    ['java', 120, '2026-01-02 00:04:05.12'],
    ['java', 100, '2026-01-02 00:04:05.1'],
    ['java', 1, '2026-01-02 00:04:05.001']
  ]) {
    const s = sourceConfig(
      { ...gateway, timestampFormat: format, headers: [{ name: 'X-Site', value: 'east' }] },
      true
    )
    const { headers, body } = httpRequest(s)
    await signHuafa(s, headers, now + ms)
    assert.equal(headers.get('timestamp'), expected)
    assert.equal(headers.get('appid'), gateway.appId)
    assert.equal(
      headers.get('sign'),
      createHmac('sha1', gateway.appSecret)
        .update('appid=monitor-2&timestamp=' + expected)
        .digest('hex')
    )
    assert.equal(headers.get('Content-Type'), 'application/json')
    assert.equal(headers.get('x-site'), 'east')
    assert.equal(body, gateway.body)
    assert.ok(!JSON.stringify([...headers]).includes(gateway.appSecret))
  }
  assert.equal(
    httpRequest({ ...gateway, body: '' }).headers.get('Content-Type'),
    'application/json'
  )
  assert.equal(
    readPoint(
      { data: [{ id: '1000000000000000001', properties: { charging_power: 7 } }] },
      "$.data[?(@.id == '1000000000000000001')].properties.charging_power"
    ),
    7
  )
})
test('华发认证拒绝冲突的请求头、不完整凭据和非法时间格式，切换认证时清除私密配置', () => {
  for (const name of ['appID', 'timestamp', 'SIGN'])
    assert.throws(
      () => sourceConfig({ ...gateway, headers: [{ name, value: 'abc' }] }, true),
      /重复/
    )
  for (const field of [{ appId: '' }, { appSecret: ' ' }, { timestampFormat: 'invalid' }])
    assert.throws(() => sourceConfig({ ...gateway, ...field }, true))
  assert.equal(sourceConfig({ ...gateway, auth: 'none' }, true).appSecret, '')
  assert.equal(sourceConfig(gateway).appSecret, '')
})
test('华发轮询按次签名，拒绝网关业务错误，关闭监听后不再发请求', async (t) => {
  const responses = [],
    states = [],
    received = []
  let tick
  globalThis.window = {
    clearTimeout,
    setTimeout: (fn) => {
      tick = fn
    }
  }
  t.after(() => {
    delete globalThis.window
  })
  t.mock.method(globalThis, 'fetch', async (_, req) => {
    responses.push(req.headers)
    return Response.json({ code: responses.length === 1 ? 401 : 200, data: 7 })
  })
  let now = 1770000000000
  t.mock.method(Date, 'now', () => now)
  const ready = Promise.withResolvers()
  const stop = subscribeSources(
    [gateway],
    (_, data) => received.push(data),
    (_, state) => {
      states.push(state)
      if (state.includes('401')) ready.resolve()
    }
  )
  await ready.promise
  assert.equal(received.length, 0)
  now += 3000
  await tick()
  assert.equal(responses.length, 2)
  assert.notEqual(responses[0].get('sign'), responses[1].get('sign'))
  assert.equal(received.length, 1)
  assert.equal(states.at(-1), '接收中')
  stop()
  const cancel = subscribeSources(
    [gateway],
    () => {},
    () => {}
  )
  cancel()
  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.equal(responses.length, 2)
})

test('按条件从数组定位单值，区分字符串和数字，保留零和布尔值', () => {
  const first = { deviceId: 123123, properties: { num: 0 } },
    second = { deviceId: '123123', properties: { num: 17, 'a.b': true } }
  const data = { data: { list: [first, second] } }
  const path = "$.data.list[?(@.deviceId == '123123')].properties.num"
  assert.equal(readPoint(data, path), 17)
  assert.equal(readPoint(data, '$.data.list[?@.deviceId == 123123].properties.num'), 0)
  assert.equal(readPoint(data, "$.data.list[-1].properties['a.b']"), 1)
  assert.equal(readPoint(data, 'data.list[0].properties.num'), 0)
  assert.equal(readPoint(data, '$.data.list[?(@.properties.num >= 10)].properties.num'), 17)
  data.data.list.reverse()
  assert.equal(readPoint(data, path), 17)
  data.data.list.push(second)
  assert.equal(readPoint(data, path), undefined)
  assert.equal(readPoint(data, '$.data.list[?(@.deviceId == 1)].properties.num'), undefined)
  for (const invalid of [
    '$.list[?(@.id = 1)]',
    '$.list[?(@.id == foo())]',
    '$.a[0',
    '$.a..b',
    '$.a[*]'
  ])
    assert.throws(() => checkPath(invalid))
})

const http = { ...defaultSource(), type: 'HTTP', url: 'https://example.org/state?area=1' }
test('HTTP 查询参数、Basic、Bearer、API Key 和自定义请求体独立生效', () => {
  const cfg = sourceConfig(
    {
      ...http,
      auth: 'basic',
      username: 'user',
      password: 'pass',
      params: [{ name: 'name', value: 'A & B' }]
    },
    true
  )
  assert.equal(requestUrl(cfg), 'https://example.org/state?area=1&name=A+%26+B')
  assert.equal(httpRequest(cfg).headers.get('authorization'), 'Basic ' + btoa('user:pass'))
  const post = {
    ...http,
    method: 'POST',
    bodyType: 'form',
    body: 'a=b',
    headers: [{ name: 'X-Plant', value: 'bj' }],
    auth: 'bearer',
    token: 'demo'
  }
  const req = httpRequest(sourceConfig(post, true))
  assert.equal(req.headers.get('Authorization'), 'Bearer demo')
  assert.equal(req.headers.get('X-Plant'), 'bj')
  assert.equal(req.headers.get('Content-Type'), 'application/x-www-form-urlencoded')
  assert.equal(req.body, 'a=b')
  assert.equal(
    httpRequest(sourceConfig({ ...post, auth: 'header' }, true)).headers.get('X-API-Key'),
    'demo'
  )
  assert.equal(
    new URL(requestUrl(sourceConfig({ ...post, auth: 'query' }, true))).searchParams.get(
      'X-API-Key'
    ),
    'demo'
  )
  assert.throws(() => sourceConfig({ ...post, bodyType: 'json' }, true))
  assert.throws(() =>
    sourceConfig({ ...post, headers: [{ name: 'authorization', value: 'conflict' }] }, true)
  )
})

test('WebSocket 按订阅内容隔离连接，重连重新订阅，停止后不重连', (t) => {
  const sockets = [],
    sent = []
  const original = globalThis.WebSocket
  let reconnect
  globalThis.window = {
    setTimeout: (fn) => {
      reconnect = fn
    },
    clearTimeout
  }
  globalThis.WebSocket = class {
    constructor(url) {
      sockets.push(this)
      this.url = url
    }
    send(content) {
      sent.push(content)
    }
    close() {
      this.onclose()
    }
  }
  t.after(() => {
    globalThis.WebSocket = original
    delete globalThis.window
  })
  const a = {
    ...defaultSource(),
    type: 'WebSocket',
    url: 'wss://example.org/feed',
    params: [{ name: 'plant', value: 'east' }],
    subscribe: 'sub A'
  }
  const stop = subscribeSources(
    [a, { ...a, id: 'A2' }, { ...a, id: 'B', subscribe: 'sub B' }],
    () => {},
    () => {}
  )
  assert.equal(sockets.length, 2)
  assert.equal(sockets[0].url, 'wss://example.org/feed?plant=east')
  sockets.forEach((s) => s.onopen())
  sockets[0].close()
  reconnect()
  reconnect = undefined
  sockets[2].onopen()
  assert.deepEqual(sent, ['sub A', 'sub B', 'sub A'])
  stop()
  assert.equal(reconnect, undefined)
})

test('完整加密文件可恢复，错误口令及修改后的文件不会被导入', async () => {
  const config = {
    password: 'demo-secret',
    url: 'https://example.org/telemetry',
    headers: [{ value: 'hidden' }]
  }
  const pass = 'sample passphrase 2026'
  const file = await lockFile(config, pass)
  assert.ok(!JSON.stringify(file).includes('demo-secret'))
  assert.deepEqual(await unlockFile(file, pass), config)
  await assert.rejects(unlockFile(file, pass + '!'))
  await assert.rejects(unlockFile({ ...file, data: file.data.slice(0, 30) + '!' }, pass))
})
