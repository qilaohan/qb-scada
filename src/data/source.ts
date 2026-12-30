import { checkPath, readField } from './path.js'
export { readField } from './path.js'
export type Params = Array<{ name: string; value: string }>
export const defaultId = 'default'
export type Source = {
  method: 'GET' | 'POST'
  auth: 'none' | 'basic' | 'bearer' | 'header' | 'query' | 'huafa'
  appId: string
  appSecret: string
  timestampFormat: 'millis' | 'java'
  keyName: string
  token: string
  headers: Params
  params: Params
  bodyType: 'json' | 'form' | 'text'
  body: string
  subscribe: string
  clientId: string
  qos: 0 | 1 | 2
  sealed?: string
  id: string
  name: string
  deviceId: string
  filterPath: string
  root: string
  blocked: boolean
  requiresAuth: boolean
  type: '模拟数据' | 'HTTP' | 'WebSocket' | 'MQTT'
  url: string
  topic: string
  interval: number
  timeout: number
  username: string
  password: string
}
export const defaultSource = (): Source => ({
  method: 'GET',
  auth: 'none',
  appId: '',
  appSecret: '',
  timestampFormat: 'millis',
  keyName: 'X-API-Key',
  token: '',
  headers: [],
  params: [],
  bodyType: 'json',
  body: '',
  subscribe: '',
  clientId: '',
  qos: 0,
  id: defaultId,
  name: '默认数据源',
  deviceId: '',
  filterPath: '',
  root: '',
  blocked: false,
  requiresAuth: false,
  type: '模拟数据',
  url: '',
  topic: '',
  interval: 3,
  timeout: 15,
  username: '',
  password: ''
})

export function validateSource(s: Source) {
  if (s.type === '模拟数据') return
  if (!URL.canParse(s.url)) throw Error('请输入完整的平台地址')
  const url = new URL(s.url)
  if (
    url.username ||
    url.password ||
    !(s.type === 'HTTP' ? ['http:', 'https:'] : ['ws:', 'wss:']).includes(url.protocol)
  )
    throw Error(s.type === 'HTTP' ? '请输入 HTTP(S) 地址' : '请输入 WS(S) 地址')
  if (s.type === 'MQTT' && !s.topic.trim()) throw Error('请填写订阅主题')
  if (!Number.isFinite(s.timeout) || s.timeout < 2 || s.timeout > 3600)
    throw Error('失效时间需在 2 至 3600 秒之间')
  if (
    s.type === 'HTTP' &&
    (!Number.isFinite(s.interval) || s.interval < 1 || s.interval >= s.timeout)
  )
    throw Error('轮询周期需至少 1 秒且小于失效时间')
}

export function readPoint(message: unknown, path: string) {
  let data = readField(message, path)
  if (typeof data === 'boolean') return Number(data)
  if (typeof data === 'string' && data.trim()) data = Number(data)
  if (typeof data === 'number' && Number.isFinite(data)) return data
}

export const deviceToken = '${deviceId}'
export function usesDevice(s: Source) {
  return [
    s.url,
    s.topic,
    s.body,
    s.subscribe,
    s.deviceId,
    s.root,
    s.filterPath,
    ...s.params.map((p) => p.value),
    ...s.headers.map((p) => p.value)
  ].some((value) => value.includes(deviceToken))
}

export function devicePath(path = '', id = '') {
  if (!path.includes(deviceToken)) return path
  if (!id) throw Error('请填写外部设备 ID')
  if (!/^[\p{L}\p{N}_.:@ -]+$/u.test(id)) throw Error('路径中的设备 ID 含特殊字符')
  const result = path.replaceAll(deviceToken, () => id)
  checkPath(result)
  return result
}

// 每次实例化都复制模板。JSON 只替换字符串内的占位符，保留长整型 ID 的原文。
export function instantiateSource(s: Source, id = ''): Source {
  if (!usesDevice(s)) return s
  if (!id.trim()) throw Error('请填写外部设备 ID')
  if (id.length > 128 || /[{}\u0000-\u001f]/.test(id)) throw Error('外部设备 ID 无效')
  if (s.url.includes(deviceToken)) {
    const authority = /^[a-z]+:\/\/[^/?#]+/i.exec(s.url)?.[0]
    if (!authority || authority.includes(deviceToken) || id === '.' || id === '..')
      throw Error('设备 ID 只能用于地址的路径和参数')
  }
  if (s.topic.includes(deviceToken) && /[+#/]/.test(id))
    throw Error('主题中的设备 ID 不能包含 /、+ 或 #')
  const fill = (v: string, value = id) => v.replaceAll(deviceToken, () => value)
  const pairs = (params: Params) => params.map((p) => ({ ...p, value: fill(p.value) }))
  const encoded = encodeURIComponent(id)
  const escaped = JSON.stringify(id).slice(1, -1)
  return {
    ...s,
    url: fill(s.url, encoded),
    params: pairs(s.params),
    headers: pairs(s.headers),
    body: fill(s.body, s.bodyType === 'json' ? escaped : s.bodyType === 'form' ? encoded : id),
    subscribe: fill(s.subscribe, /^\s*[[{]/.test(s.subscribe) ? escaped : id),
    topic: fill(s.topic),
    deviceId: fill(s.deviceId),
    root: devicePath(s.root, id),
    filterPath: devicePath(s.filterPath, id)
  }
}

const placeholder = '{deviceId}'
export function resolveSource(s: Source): Source {
  if (usesDevice(s)) throw Error('请填写外部设备 ID')
  const id = s.deviceId
  const usesId = [s.url, s.topic, s.root].some((x) => x.includes(placeholder))
  if (!id && (usesId || s.filterPath)) throw Error('请填写报文匹配值，或将旧地址模板改为具体参数')
  if (id && !usesId && !s.filterPath) throw Error('请填写报文匹配路径，或清空匹配值')
  if (usesId && (/[+#/\u0000]/.test(id) || id === '.' || id === '..'))
    throw Error('设备 ID 不能包含 /、+、# 或为相对路径')
  if (id.includes('.') && s.root.includes(placeholder))
    throw Error('用于点分路径的设备 ID 不能包含点号')
  if (s.url.split('/').slice(0, 3).join('/').split('?')[0].includes(placeholder))
    throw Error('设备 ID 只能用于地址的路径和参数')
  const result = {
    ...s,
    url: s.url.replaceAll(placeholder, encodeURIComponent(id)),
    topic: s.topic.replaceAll(placeholder, () => id),
    root: s.root.replaceAll(placeholder, () => id)
  }
  validateSource(result)
  if (s.type !== '模拟数据') {
    const url = new URL(result.url)
    if (url.hash) throw Error('平台地址不能包含片段标识')
    if (
      usesId &&
      Array.from(url.searchParams.keys()).some((k) =>
        /token|secret|passw|signature|authorization|api[_-]?key/i.test(k)
      )
    )
      throw Error('请将旧模板中的密钥移到认证配置')
    checkPath(result.root)
    checkPath(result.filterPath)
    if (
      s.type === 'MQTT' &&
      result.topic
        .split('/')
        .some(
          (part, i, all) =>
            (part.includes('+') && part !== '+') ||
            (part.includes('#') && (part !== '#' || i !== all.length - 1))
        )
    )
      throw Error('MQTT 主题通配符位置不正确')
  }
  return result
}

// 本地快照只保存已加密的连接。完整配置仅用于活动会话和加密文件内部。
export function sourceConfig(raw: Source, full = false): Source {
  const string = (v: unknown, max: number) => {
    if (v == null) return ''
    if (typeof v !== 'string' || v.length > max) throw Error('数据源字段无效或过长')
    return v.trim()
  }
  const id = string(raw.id, 80),
    name = string(raw.name, 48)
  if (!/^[a-zA-Z0-9_-]+$/.test(id) || !name) throw Error('请输入数据源名称并检查编号')
  if (!['模拟数据', 'HTTP', 'WebSocket', 'MQTT'].includes(raw.type)) throw Error('不支持的监听方式')
  if (!full && raw.sealed) {
    if (typeof raw.sealed !== 'string' || raw.sealed.length > 1000000)
      throw Error('本地连接记录无效')
    return { ...defaultSource(), id, name, type: raw.type, sealed: raw.sealed, blocked: true }
  }
  const field = (v: unknown, max = 8192) => {
    if (v == null) return ''
    if (typeof v !== 'string' || v.length > max) throw Error('请求字段无效或过长')
    return v
  }
  const pairs = (rows: Params = []) => {
    if (!Array.isArray(rows) || rows.length > 64) throw Error('单组参数上限为 64 行')
    return rows.map((row) => {
      const key = string(row.name, 128)
      if (!key) throw Error('请填写参数名或移除空行')
      return { name: key, value: field(row.value) }
    })
  }
  const http = raw.type === 'HTTP',
    ws = raw.type === 'WebSocket'
  const mqtt = raw.type === 'MQTT',
    remote = raw.type !== '模拟数据'
  const config: Source = {
    ...defaultSource(),
    id,
    name,
    type: raw.type,
    url: remote ? string(raw.url, 2048) : '',
    topic: mqtt ? string(raw.topic, 512) : '',
    deviceId: remote ? string(raw.deviceId, 128) : '',
    filterPath: remote ? string(raw.filterPath, 512) : '',
    root: remote ? string(raw.root, 512) : '',
    interval: raw.type === 'HTTP' ? raw.interval : 3,
    timeout: remote ? raw.timeout : 15,
    requiresAuth: mqtt && (raw.requiresAuth === true || !!raw.username || !!raw.password),
    blocked: remote && raw.blocked === true
  }
  if (full) {
    if (http || ws) config.params = pairs(raw.params)
    if (http) {
      config.method = raw.method ?? 'GET'
      config.auth = raw.auth ?? 'none'
      if (
        !['GET', 'POST'].includes(config.method) ||
        !['none', 'basic', 'bearer', 'header', 'query', 'huafa'].includes(config.auth)
      )
        throw Error('不支持的请求或认证方式')
      config.headers = pairs(raw.headers)
      if (config.auth === 'huafa') {
        config.appId = string(raw.appId, 128)
        config.appSecret = field(raw.appSecret)
        config.timestampFormat = raw.timestampFormat ?? 'millis'
      }
      if (config.method === 'POST') {
        config.bodyType = raw.bodyType ?? 'json'
        if (!['json', 'form', 'text'].includes(config.bodyType)) throw Error('请求体格式错误')
        config.body = field(raw.body, 65536)
      }
      if (['header', 'query'].includes(config.auth)) config.keyName = string(raw.keyName, 128)
      if (['header', 'query', 'bearer'].includes(config.auth)) config.token = field(raw.token)
    }
    if (ws) config.subscribe = field(raw.subscribe, 65536)
    if (mqtt || config.auth === 'basic') {
      config.username = field(raw.username)
      config.password = field(raw.password)
    }
    if (mqtt) {
      config.clientId = string(raw.clientId, 128)
      config.qos = raw.qos ?? 0
      if (![0, 1, 2].includes(config.qos)) throw Error('无效的 QoS')
    }
  }
  if (full && JSON.stringify(config).length > 180000)
    throw Error('单个来源的参数过长，请精简请求内容')
  const resolved = resolveSource(instantiateSource(config, 'sample-device'))
  if (http && full) httpRequest(resolved)
  return config
}

export function sourceList(raw?: Source[], full = false) {
  if (raw === undefined) return [defaultSource()]
  if (!Array.isArray(raw) || !raw.length || raw.length > 100)
    throw Error('每张图纸支持 1 到 100 个数据源')
  const list = raw.map((s) => sourceConfig(s, full))
  if (
    !list.some((s) => s.id === defaultId) ||
    new Set(list.map((s) => s.id)).size !== list.length ||
    new Set(list.map((s) => s.name.toLowerCase())).size !== list.length
  )
    throw Error('数据源名称或编号重复，或缺少默认源')
  return list
}

export function requestUrl(s: Source) {
  const url = new URL(s.url)
  for (const { name, value } of s.params) url.searchParams.append(name, value)
  if (s.auth === 'query') url.searchParams.set(s.keyName, s.token)
  return url.href
}

export function httpRequest(s: Source) {
  const headers = new Headers()
  function put(name: string, value: string) {
    if (
      !name ||
      /^(?:cookie2?|host|origin|referer|content-length|connection|upgrade|transfer-encoding|proxy-.*|sec-.*)$/i.test(
        name
      )
    )
      throw Error('请求头名称不允许或由浏览器管理')
    try {
      if (headers.has(name)) throw Error()
      headers.set(name, value)
    } catch {
      throw Error('请求头重复或格式无效，请检查认证和请求头')
    }
  }
  if (s.auth === 'huafa') {
    if (!s.appId || /[^!-~]|&/.test(s.appId)) throw Error('请填写有效的 AppID')
    if (!s.appSecret.trim()) throw Error('请填写 AppSecret')
    if (!['millis', 'java'].includes(s.timestampFormat)) throw Error('时间戳格式无效')
    if (s.headers.some(({ name }) => /^(appid|timestamp|sign)$/i.test(name)))
      throw Error('appid、timestamp、sign 由签名生成，请移除重复的请求头')
    put('appid', s.appId)
  } else if (s.auth === 'basic') {
    if (!s.username || s.username.includes(':')) throw Error('请输入有效的 Basic 用户名')
    const bytes = new TextEncoder().encode(s.username + ':' + s.password)
    put('Authorization', 'Basic ' + btoa(String.fromCharCode(...bytes)))
  } else if (s.auth !== 'none') {
    if (!s.token.trim()) throw Error('请填写认证凭据')
    if (s.auth === 'bearer') put('Authorization', 'Bearer ' + s.token)
    else if (!s.keyName) throw Error('请填写 API Key 参数名')
    else if (s.auth === 'header') put(s.keyName, s.token)
  }
  for (const row of s.headers) put(row.name, row.value)
  let body: string | undefined
  if (s.method === 'POST' && (s.body || s.auth === 'huafa')) {
    body = s.body || undefined
    if (body && s.bodyType === 'json') {
      try {
        JSON.parse(body)
      } catch {
        throw Error('请求体不是有效 JSON')
      }
    }
    const mime = {
      json: 'application/json',
      form: 'application/x-www-form-urlencoded',
      text: 'text/plain'
    }
    if (!headers.has('Content-Type')) put('Content-Type', mime[s.bodyType])
  }
  return { method: s.method, headers, body }
}

// V1.3 使用毫秒数。兼容示例按北京时间模拟 java.sql.Timestamp.toString() 的小数位。
export async function signHuafa(s: Source, headers: Headers, now = Date.now()) {
  if (!globalThis.crypto?.subtle) throw Error('签名需要 HTTPS 或 localhost')
  const timestamp =
    s.timestampFormat === 'java'
      ? new Date(now + 8 * 3600000)
          .toISOString()
          .slice(0, -1)
          .replace('T', ' ')
          .replace(/0{1,2}$/, '')
      : String(now)
  const utf8 = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    utf8.encode(s.appSecret),
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  )
  const bytes = await crypto.subtle.sign(
    'HMAC',
    key,
    utf8.encode('appid=' + s.appId + '&timestamp=' + timestamp)
  )
  headers.set('timestamp', timestamp)
  headers.set(
    'sign',
    Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
  )
}

export function payload(s: Source, data: unknown) {
  if (s.filterPath) {
    const value = readField(data, s.filterPath)
    if ((typeof value !== 'string' && typeof value !== 'number') || String(value) !== s.deviceId)
      return
  }
  return s.root ? readField(data, s.root) : data
}

export function simulation() {
  const t = Date.now() / 3500
  return {
    gateOpen: Math.floor(t) % 2 === 0,
    online: Math.floor(t / 2) % 2 === 0,
    deviceName: '北门道闸',
    tower: true,
    chiller: true,
    ahu: true,
    pumpC: true,
    supply: 7.2 + Math.sin(t) * 0.4,
    returnTemp: 12.6 + Math.sin(t) * 0.6,
    cooling: 28.4 + Math.cos(t) * 0.8,
    level: Math.round(65 + 18 * Math.sin(t)),
    pumpA: true,
    pumpB: false,
    valve: true,
    pressure: +(0.38 + 0.04 * Math.sin(t)).toFixed(2),
    flow: +(83 + 5 * Math.cos(t)).toFixed(1),
    output: Math.round(42 + 12 * Math.cos(t))
  }
}

// 只保留可绑定的路径。限制扫描深度和总量，避免大型设备列表阻塞主线程。
export function discoverPaths(message: unknown, paths: Set<string>) {
  let remaining = 512
  function visit(data: unknown, prefix: string, depth: number) {
    if (depth >= 8 || data == null || typeof data !== 'object') return
    for (const key in data) {
      if (paths.size >= 200 || --remaining < 0) break
      if (!Object.hasOwn(data, key) || !key || /[.\s[\]()=!<>?@*|&$]/u.test(key)) continue
      const path = prefix ? prefix + '.' + key : key
      if (path.length > 120) continue
      const value = (data as Record<string, unknown>)[key]
      if (typeof value === 'object') visit(value, path, depth + 1)
      else if (readPoint(data, key) !== undefined) paths.add(path)
    }
  }
  visit(message, '', 0)
}

// 仅预览或用户主动测试时连接。精确 MQTT 主题共享客户端，通配与共享订阅由代理独立过滤。
// 按实际传输配置复用监听。逻辑源各自过滤、选择根路径并独立判断点位超时。
const isolatedTopic = (topic: string) => /[+#]/.test(topic) || topic.startsWith('$share/')
export function subscribeSources(
  sources: Source[],
  receive: (id: string, data: unknown) => void,
  status: (id: string, state: string, reset?: boolean) => void
) {
  const groups = new Map<string, Source[]>()
  const stops: Array<() => void> = []
  for (const config of sources) {
    if (config.blocked || (config.requiresAuth && !config.username && !config.password)) {
      status(config.id, config.blocked ? '待确认' : '待填凭据', true)
      continue
    }
    const s = resolveSource(config)
    const key = JSON.stringify([
      s.type,
      s.url,
      isolatedTopic(s.topic) ? s.topic : '',
      s.interval,
      s.type === 'HTTP' ? s.timeout : 0,
      s.username,
      s.password,
      s.method,
      s.auth,
      s.appId,
      s.appSecret,
      s.timestampFormat,
      s.keyName,
      s.token,
      s.params,
      s.headers,
      s.bodyType,
      s.body,
      s.subscribe,
      s.clientId,
      s.qos
    ])
    const group = groups.get(key) ?? []
    group.push(s)
    groups.set(key, group)
  }
  for (const group of groups.values()) {
    const matched = new Set<string>()
    const topics = [...new Set(group.map((s) => s.topic))]
    const recipients = (topic?: string) =>
      topic === undefined || isolatedTopic(group[0].topic)
        ? group
        : group.filter((s) => s.topic === topic)
    const close = listen(
      group[0],
      (data, topic) => {
        for (const s of recipients(topic)) {
          const value = payload(s, data)
          if (value !== undefined) {
            matched.add(s.id)
            receive(s.id, value)
          }
        }
      },
      (state, reset, topic) => {
        for (const s of recipients(topic)) {
          if (reset) matched.delete(s.id)
          status(s.id, state === '接收中' && !matched.has(s.id) ? '等待匹配' : state, reset)
        }
      },
      topics
    )
    stops.push(close)
  }
  return () => stops.forEach((stop) => stop())
}

export function listen(
  s: Source,
  receive: (data: unknown, topic?: string) => void,
  status: (state: string, reset?: boolean, topic?: string) => void,
  topics = [s.topic]
) {
  let closed = false
  let timer: number | undefined
  let close = () => {}
  const show = (msg: string, reset = false, topic?: string) => {
    if (!closed) status(msg, reset, topic)
  }
  function message(raw: string, topic?: string) {
    if (closed) return
    try {
      const parsed: unknown = JSON.parse(raw)
      if (!parsed || typeof parsed !== 'object') throw Error()
      if (s.auth === 'huafa' && 'code' in parsed && String(parsed.code) !== '200') {
        const code = String(parsed.code)
        show(
          '华发接口返回错误' + (/^\d{1,8}$/.test(code) ? ' ' + code : '') + '，请检查签名和参数',
          true
        )
        return
      }
      receive(parsed, topic)
      show('接收中', false, topic)
    } catch {
      show('消息需为 JSON 对象', false, topic)
    }
  }
  show('连接中')
  if (s.type === '模拟数据') {
    const tick = () => {
      receive(simulation())
      show('模拟运行')
    }
    tick()
    timer = window.setInterval(tick, 1000)
  } else if (s.type === 'HTTP') {
    const abort = new AbortController()
    close = () => abort.abort()
    const poll = async () => {
      try {
        const request = httpRequest(s)
        if (s.auth === 'huafa') {
          try {
            await signHuafa(s, request.headers)
          } catch {
            show('签名失败，请检查凭据并使用 HTTPS 或 localhost', true)
            return
          }
          if (closed) return
        }
        const res = await fetch(requestUrl(s), {
          ...request,
          redirect: 'error',
          credentials: 'omit',
          cache: 'no-store',
          signal: AbortSignal.any([abort.signal, AbortSignal.timeout(s.timeout * 1000)])
        })
        if (!res.ok) show('HTTP ' + res.status + '，请检查地址和认证', true)
        else message(await res.text())
      } catch {
        show('请求失败，等待重试', true)
      }
      if (!closed) timer = window.setTimeout(poll, s.interval * 1000)
    }
    void poll()
  } else if (s.type === 'WebSocket') {
    const start = () => {
      try {
        const ws = new WebSocket(requestUrl(s))
        close = () => ws.close()
        ws.onopen = () => {
          if (closed) return
          if (s.subscribe) ws.send(s.subscribe)
          show('等待消息')
        }
        ws.onmessage = (e) => message(e.data)
        ws.onclose = () => {
          if (closed) return
          show('已断开，正在重连', true)
          timer = window.setTimeout(start, 3000)
        }
      } catch {
        show('连接失败', true)
      }
    }
    start()
  } else {
    void import('mqtt')
      .then(({ default: mqtt }) => {
        if (closed) return
        const client = mqtt.connect(s.url, {
          ...(s.clientId ? { clientId: s.clientId } : {}),
          username: s.username || undefined,
          password: s.password || undefined,
          reconnectPeriod: 3000,
          resubscribe: false
        })
        close = () => client.end(true)
        client.on('connect', () => {
          if (closed) return
          show('等待消息')
          for (const topic of topics)
            client.subscribe(topic, { qos: s.qos }, (err, grants) => {
              if (err || grants?.some((g) => g.qos === 128)) show('订阅失败', true, topic)
            })
        })
        client.on('message', (topic, payload) => message(payload.toString(), topic))
        client.on('error', () => show('连接异常', true))
        client.on('close', () => show('已断开，正在重连', true))
      })
      .catch(() => show('MQTT 启动失败', true))
  }
  return () => {
    closed = true
    window.clearTimeout(timer)
    close()
  }
}
