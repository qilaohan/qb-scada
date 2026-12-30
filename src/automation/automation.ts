import type { Behavior, DeviceState } from './behavior'
import { components, effects } from '../devices/components.js'
import { readField, checkPath } from '../data/path.js'

export const comparisons = ['==', '!=', '>', '>=', '<', '<=', '包含', '为空', '有值']
export const eventNames = {
  click: '单击',
  double: '双击',
  change: '属性值变化',
  enter: '条件成立',
  leave: '条件恢复',
  alarm: '进入越限',
  recover: '恢复正常'
}
export const actionNames = {
  detail: '打开设备详情',
  message: '显示提示',
  host: '通知业务系统',
  simulate: '模拟操作'
}
export type Clause = { op: string; expected: string; output: string }
export type Reaction = {
  enabled: boolean
  when: keyof typeof eventNames
  action: keyof typeof actionNames
  path: string
  op: string
  expected: string
  message: string
}
export type Linkage = {
  key: string
  enabled: boolean
  path: string
  mode: 'match' | 'direct' | 'always' | 'range'
  rows: Clause[]
  fallback: string
  period: number
  reverse: boolean
  min: number
  max: number
  start: number
  end: number
  factor: number
  bias: number
  unit: string
  digits: number
  empty: string
  color: string
  amount: number
  legacy?: boolean
}
export type Setup = Behavior & { type?: string; unit?: string; name?: string }
export type Setting = string | number | boolean | Linkage[] | Reaction[] | undefined
const effectMap: Record<string, (string | number)[]> = effects
export const kindOf = (k: string): string => String(effectMap[k][1])
export function makeLink(type: string, key: string): Linkage {
  const def = components[type],
    field = (def.special as Record<string, string>)[key] || 'online',
    f = def.fields[field]
  const kind = kindOf(key),
    color = kind === 'color',
    text = kind === 'text'
  const min = f.type === 'number' ? f.min : 0,
    max = f.type === 'number' ? f.max : 100
  const expected =
    f.type === 'boolean' ? 'true' : f.type === 'string' ? f.values[0] : String((max + min) / 2)
  return {
    key,
    path: f.path,
    enabled: true,
    mode: kind === 'range' ? 'range' : kind === 'value' || text ? 'direct' : 'match',
    rows: [
      {
        op: f.type === 'number' ? '>=' : '==',
        expected,
        output: key === 'signalColor' ? 'GREEN' : color ? '#10b981' : text ? '运行' : '1'
      }
    ],
    fallback: key === 'signalColor' ? 'OFF' : color ? '#dc4545' : text ? '停止' : '0',
    min: key === 'value' && ['tank', 'drain'].includes(type) ? 0 : min,
    max,
    start: Number(effectMap[key][2] ?? 0),
    end: Number(effectMap[key][3] ?? 100),
    period: key === 'gate' ? 0.8 : 2,
    reverse: false,
    amount: 40,
    color: '#3281f5',
    factor: 1,
    bias: 0,
    unit: (f.type === 'number' && f.unit) || def.unit,
    digits: f.type === 'number' ? f.digits : 1,
    empty: '--'
  }
}
export function defaultLinks(type: string) {
  return components[type].defaults.map((key: string) => makeLink(type, key))
}
export function newEvent(): Reaction {
  return {
    enabled: true,
    when: 'click',
    action: 'detail',
    path: '',
    op: '==',
    expected: 'true',
    message: ''
  }
}
function valid(ok: unknown, message = '联动配置无效'): asserts ok {
  if (!ok) throw Error(message)
}
function str(value: unknown, max = 128) {
  valid(typeof value === 'string' && value.length <= max, '字段过长或类型错误')
  return value
}
function path(v: string) {
  checkPath(str(v, 512))
  return v
}
function num(value: number, lo = -1e9, hi = 1e9) {
  valid(Number.isFinite(value) && value >= lo && value <= hi, '参数不在有效范围内')
  return value
}
function color(v: string) {
  valid(/^#[\da-f]{6}$/i.test(str(v)), '颜色格式无效')
  return v
}
function condition(op: string, expected: string) {
  valid(comparisons.includes(op), '比较方式无效')
  str(expected)
  if (['>', '<', '>=', '<='].includes(op))
    valid(expected.trim() && Number.isFinite(Number(expected)), '大小比较需要数字')
  return { op, expected }
}
export function validateLink(type: string, r: Linkage): Linkage {
  const def = components[type]
  valid(
    typeof r.key === 'string' &&
      (Object.hasOwn(def.special, r.key) ||
        def.common.includes(r.key) ||
        r.key === 'value' ||
        (r.key === 'reading2' && ['heatCounter', 'ductProbe'].includes(type))),
    '此组件不支持该效果'
  )
  const kind = kindOf(r.key)
  const modes =
    kind === 'range'
      ? ['range']
      : kind === 'value'
        ? ['direct']
        : kind === 'text'
          ? ['direct', 'match']
          : ['match', 'always']
  valid(
    modes.includes(r.mode) && Array.isArray(r.rows) && r.rows.length && r.rows.length <= 24,
    '请设置 1 到 24 条映射'
  )
  const output = (v: string) => {
    if (kind === 'color') return color(v)
    if (kind !== 'text') valid(['1', '0'].includes(v))
    return str(v)
  }
  const rows = r.rows.map((row) => ({
    ...condition(row.op, row.expected),
    output: output(row.output)
  }))
  valid(r.min < r.max, '数据范围下限应小于上限')
  valid(Number.isInteger(r.digits), '小数位应为整数')
  if (kind === 'range') {
    const lo = r.key === 'pan' ? -180 : 0,
      hi = ['angle', 'pan'].includes(r.key)
        ? 360
        : r.key === 'gateAngle'
          ? 90
          : r.key === 'pumps'
            ? 3
            : r.key === 'speed'
              ? 10
              : 100
    num(r.start, lo, hi)
    num(r.end, lo, hi)
  }
  return {
    key: r.key,
    enabled: r.enabled === true,
    mode: r.mode,
    path: path(r.path),
    rows,
    fallback: output(r.fallback),
    period: num(r.period, 0.3, 60),
    reverse: r.reverse === true,
    min: num(r.min),
    max: num(r.max),
    start: num(r.start),
    end: num(r.end),
    factor: num(r.factor),
    bias: num(r.bias),
    unit: str(r.unit),
    digits: num(r.digits, -1, 6),
    empty: str(r.empty, 32),
    color: color(r.color),
    amount: num(r.amount, 0, 100),
    legacy: r.legacy === true
  }
}
export function validateEvent(e: Reaction): Reaction {
  valid(
    Object.hasOwn(eventNames, e.when) &&
      Object.hasOwn(actionNames, e.action) &&
      typeof e.when === 'string' &&
      typeof e.action === 'string',
    '事件配置无效'
  )
  if (e.action === 'simulate')
    valid(['click', 'double'].includes(e.when), '模拟操作需使用单击或双击触发')
  if (['change', 'enter', 'leave'].includes(e.when)) valid(e.path, '请选择事件属性')
  return {
    when: e.when,
    action: e.action,
    path: path(e.path),
    ...condition(e.op, e.expected),
    enabled: e.enabled === true,
    message: str(e.message)
  }
}
export function parseSample(raw: string) {
  const data = JSON.parse(str(raw, 65536))
  valid(data && typeof data === 'object', '请填写 JSON 对象或数组')
  return data
}
export function upgrade(p: Setup) {
  const type = p.type!,
    list: Linkage[] = [],
    events: Reaction[] = []
  if (!p.linkages) {
    if (p.binding) {
      const r = makeLink(type, 'value')
      list.push({
        ...r,
        path: p.binding,
        legacy: true,
        min: p.min ?? 0,
        max: p.max ?? 100,
        digits: p.digits ?? -1,
        unit: p.unit || '',
        factor: p.factor ?? 1,
        bias: p.bias ?? 0
      })
    }
    for (const rule of p.rules ?? []) {
      if (!rule.path || rule.target === 'play') continue
      const r = makeLink(type, rule.target)
      r.path = rule.path
      r.period = p.period ?? 2
      r.rows = [
        { op: rule.op, expected: rule.expected, output: rule.target === 'gate' ? '1' : rule.yes }
      ]
      if (rule.target !== 'gate') r.fallback = rule.no
      list.push(r)
    }
    if (p.motion && p.motion !== 'none') {
      const r = makeLink(type, p.motion)
      const play = p.rules?.find((v) => v.target === 'play' && v.path)
      r.path = play?.path || p.binding || ''
      r.reverse = !!p.backwards
      r.period = p.period ?? 2
      r.legacy = !play
      if (!r.path) {
        r.mode = 'always'
        r.enabled =
          p.motionWhen === 'always' ||
          (p.motionWhen === 'alarm'
            ? !!p.alarmEnabled && ((p.sample ?? 1) <= p.low! || (p.sample ?? 1) >= p.high!)
            : (p.sample ?? 1) > 0)
      }
      r.rows = play
        ? [{ op: play.op, expected: play.expected, output: '1' }]
        : p.motionWhen === 'alarm'
          ? [
              { op: '<=', expected: String(p.low ?? 0), output: '1' },
              { op: '>=', expected: String(p.high ?? 100), output: '1' }
            ]
          : [{ op: p.motionWhen === 'always' ? '有值' : '>', expected: '0', output: '1' }]
      list.push(r)
    }
  }
  if (!p.reactions && p.onDo && p.onDo !== 'none')
    events.push({
      ...newEvent(),
      action: p.onDo,
      when: p.onWhen || 'click',
      message: p.payloadText || ''
    })
  const links = p.linkages ?? list,
    reactions = p.reactions ?? events
  valid(
    Array.isArray(links) &&
      links.length <= 32 &&
      new Set(links.map((r) => r.key)).size === links.length,
    '效果不能重复'
  )
  valid(Array.isArray(reactions) && reactions.length <= 24, '最多添加 24 个事件')
  const sampleJson = str(p.sampleJson ?? '', 65536)
  if (sampleJson) parseSample(sampleJson)
  const linkages = links.map((r) => validateLink(type, r))
  for (const pair of [
    ['gate', 'gateAngle'],
    ['valve', 'opening']
  ])
    valid(linkages.filter((r) => pair.includes(r.key)).length < 2, '同一部件只能选择一种驱动方式')
  const v = linkages.find((r) => r.key === 'value' && r.enabled)
  return {
    linkages,
    reactions: reactions.map(validateEvent),
    sampleJson,
    binding: v?.path || '',
    factor: v?.factor ?? 1,
    bias: v?.bias ?? 0,
    min: v?.min ?? 0,
    max: v?.max ?? 100,
    unit: v?.unit ?? str(p.unit ?? ''),
    digits: v && v.digits >= 0 ? v.digits : undefined
  }
}
export function compare(value: unknown, c: { op: string; expected: string }) {
  const a = String(value ?? ''),
    b = c.expected
  if (c.op === '为空') return !a.trim()
  if (c.op === '有值') return !!a.trim()
  if (c.op === '包含') return a.includes(b)
  if (c.op === '==') return a === b
  if (c.op === '!=') return a !== b
  if (!a.trim() || !Number.isFinite(+a)) return false
  return c.op === '>' ? +a > +b : c.op === '<' ? +a < +b : c.op === '>=' ? +a >= +b : +a <= +b
}
export function resolveEffect(r: Linkage, raw: unknown) {
  if (r.mode === 'always') return true
  if (raw === undefined) return null
  if (r.mode === 'match') {
    const out = r.rows.find((row) => compare(raw, row))?.output ?? r.fallback
    return ['color', 'text'].includes(kindOf(r.key)) ? out : out === '1'
  }
  if (kindOf(r.key) === 'text') return String(raw ?? '').slice(0, 128)
  if (raw === null || String(raw).trim() === '' || !Number.isFinite(Number(raw))) return null
  const v = Number(raw) * r.factor + r.bias
  if (!Number.isFinite(v)) return null
  if (r.mode === 'range')
    return r.start + (r.end - r.start) * Math.max(0, Math.min(1, (v - r.min) / (r.max - r.min)))
  return v
}
export function createReader(p: Setup, ttl: number, expand: (s: string) => string) {
  const eventList = (p.reactions ?? [])
    .filter((e) => e.enabled && ['enter', 'leave', 'change'].includes(e.when))
    .map((e) => ({ ...e, path: expand(e.path) }))
  const links = (p.linkages ?? [])
    .filter((r) => r.enabled && (r.path || r.mode === 'always'))
    .map((r) => ({ ...r, path: r.mode === 'always' ? '' : expand(r.path) }))
  const name = expand(p.namePath || '')
  const paths = new Set(
    [name, ...eventList.map((e) => e.path), ...links.map((r) => r.path)].filter(Boolean)
  )
  const cache = new Map<string, { time: number; v: unknown }>()
  return (data: unknown, now: number, reset = false) => {
    if (reset) cache.clear()
    const fired: Array<{ e: Reaction; v: unknown }> = []
    let stale = 0
    for (const path of paths) {
      const prev = cache.get(path)
      if (prev && now - prev.time >= ttl) cache.delete(path)
      const v = readField(data, path)
      if (v !== undefined && (!v || typeof v !== 'object')) {
        const old = cache.get(path)
        if (old && old.v !== v)
          for (const e of eventList) {
            if (e.path !== path) continue
            const before = compare(old.v, e),
              after = compare(v, e)
            if (e.when === 'change' || (e.when === 'enter' ? !before && after : before && !after))
              fired.push({ e, v })
          }
        cache.set(path, { time: now, v })
      }
      if (!cache.has(path)) stale++
    }
    const state: DeviceState = {}
    const n = cache.get(name)?.v
    if (typeof n === 'string' && n.trim()) state.name = n.trim().slice(0, 60)
    for (const r of links) {
      let value = cache.get(r.path)?.v
      if (r.legacy && r.key !== 'value' && value != null)
        value = Number(value) * (p.factor ?? 1) + (p.bias ?? 0)
      state[r.key] = resolveEffect(r, value)
    }
    return { state, fired, stale }
  }
}
