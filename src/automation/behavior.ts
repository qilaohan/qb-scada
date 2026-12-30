import type { Linkage, Reaction } from './automation'
import { checkPath, readField } from '../data/path.js'

export const targets = {
  gate: '闸杆升降',
  indicator: '状态灯颜色',
  tint: '主题色',
  play: '播放动效'
}
export const operators = ['==', '!=', '>', '>=', '<', '<=']
export type Rule = {
  target: keyof typeof targets
  path: string
  op: string
  expected: string
  yes: string
  no: string
}
export type DeviceState = {
  [key: string]: unknown
  name?: string
  gate?: boolean | null
  indicator?: string | null
  tint?: string | null
  play?: boolean | null
}
export function availableTargets(type: string) {
  const line = ['line', 'orthogonal'].includes(type)
  return (Object.keys(targets) as Rule['target'][]).filter((k) =>
    k === 'gate' ? type === 'barrier' : k === 'indicator' ? !line : true
  )
}
export function makeRule(target: Rule['target']): Rule {
  return { target, path: '', op: '==', expected: '1', yes: '#10b981', no: '#dc4545' }
}
function rulesFor(raw: Rule[] = [], type: string) {
  if (!Array.isArray(raw) || raw.length > 4) throw Error('属性规则数量无效')
  const seen = new Set<string>()
  return raw.map(({ target, path, op, expected, yes, no }) => {
    if (
      !availableTargets(type).includes(target) ||
      seen.has(target) ||
      !operators.includes(op) ||
      typeof path !== 'string' ||
      typeof expected !== 'string' ||
      expected.length > 128 ||
      ![yes, no].every((v) => typeof v === 'string' && /^#[\da-f]{6}$/i.test(v))
    )
      throw Error('属性规则无效或重复')
    checkPath(path)
    seen.add(target)
    return { target, path, op, expected, yes, no }
  })
}
export function hasBinding(p: Behavior) {
  if (p.linkages || p.reactions)
    return !!(
      p.namePath ||
      p.linkages?.some((r) => r.enabled && (r.path || r.mode === 'always')) ||
      p.reactions?.some((r) => r.enabled && ['change', 'enter', 'leave'].includes(r.when))
    )
  return !!(p.binding || p.namePath || p.rules?.some((r) => r.path))
}

function matches(actual: string | number | boolean, rule: Rule) {
  const { op, expected } = rule
  if (op === '==' || op === '!=') {
    const equals = String(actual) === expected
    return op === '==' ? equals : !equals
  }
  const a = Number(actual),
    b = Number(expected)
  if (!String(actual).trim() || !expected.trim() || !Number.isFinite(a) || !Number.isFinite(b))
    return null
  return op === '>' ? a > b : op === '>=' ? a >= b : op === '<' ? a < b : a <= b
}

// 推送可能分批到达，各属性按自己的最后更新时间失效。
export function deviceReader(namePath: string, rules: Rule[], ttl: number) {
  const cache = new Map<string, { at: number; value: string | number | boolean }>()
  return (data: unknown, now: number, reset = false) => {
    if (reset) cache.clear()
    const read = (path: string) => {
      const value = readField(data, path)
      if (typeof value === 'number' || typeof value === 'string' || typeof value === 'boolean')
        cache.set(path, { at: now, value })
      const last = cache.get(path)
      if (last && now - last.at < ttl) return last.value
    }
    const state: DeviceState = {}
    if (namePath) {
      const name = read(namePath)
      if (typeof name === 'string' && name.trim()) state.name = name.trim().slice(0, 60)
    }
    for (const rule of rules) {
      if (!rule.path) continue
      const val = read(rule.path)
      const result = val === undefined ? null : matches(val, rule)
      const key = rule.target
      if (key === 'gate' || key === 'play') state[key] = result
      else state[key] = result === null ? null : result ? rule.yes : rule.no
    }
    return state
  }
}

export const motions = {
  none: '无动效',
  spin: '叶轮旋转',
  pulse: '呼吸',
  halo: '光环提示',
  float: '上下浮动',
  flow: '管线流动'
}
export const triggers = { click: '单击', double: '双击', alarm: '进入越限', recover: '恢复正常' }
export const actions = {
  none: '不执行',
  detail: '打开设备详情',
  message: '显示提示',
  host: '通知业务系统'
}
export const conditions = { running: '大于零', always: '有有效值', alarm: '数值越限' }
export type Behavior = {
  linkages?: Linkage[]
  reactions?: Reaction[]
  sampleJson?: string
  phases?: Record<string, number>
  externalId?: string
  namePath?: string
  rules?: Rule[]
  deviceState?: DeviceState
  lift?: number
  onWhen?: Reaction['when']
  onDo?: keyof typeof actions
  payloadText?: string
  motion?: keyof typeof motions
  motionWhen?: keyof typeof conditions
  period?: number
  backwards?: boolean
  alarmEnabled?: boolean
  low?: number
  high?: number
  digits?: number
  min?: number
  max?: number
  factor?: number
  bias?: number
  sample?: number
  binding?: string
  live?: number | null
}
export function numeric(raw: unknown, min: number, max: number, fallback: number) {
  if (raw === undefined) return fallback
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < min || raw > max)
    throw Error('属性数值超出范围')
  return raw
}
function option<T extends object>(options: T, key: keyof T | undefined, fallback: keyof T) {
  return key !== undefined && typeof key === 'string' && Object.hasOwn(options, key)
    ? key
    : fallback
}
export const rotors = ['pump', 'fan', 'ahu', 'tower', 'airCooler', 'booster', 'exhaust']
export function behavior(b: Behavior, type: string): Behavior {
  const min = numeric(b.min, -1e9, 1e9, 0),
    max = numeric(b.max, -1e9, 1e9, 100)
  const low = numeric(b.low, -1e9, 1e9, 0),
    high = numeric(b.high, -1e9, 1e9, 100)
  if (min >= max || low >= high) throw Error('下限必须小于上限')
  const motion = option(motions, b.motion, 'none')
  const line = type === 'line' || type === 'orthogonal'
  const { namePath = '', externalId = '' } = b
  if (typeof namePath !== 'string' || typeof externalId !== 'string' || externalId.length > 128)
    throw Error('设备信息无效')
  checkPath(namePath)
  return {
    namePath,
    externalId: externalId.trim(),
    rules: rulesFor(b.rules, type),
    min,
    max,
    low,
    high,
    alarmEnabled: b.alarmEnabled === true,
    period: numeric(b.period, 0.3, 60, 2),
    motion:
      (line && motion !== 'flow') ||
      (!line && motion === 'flow') ||
      (motion === 'spin' && !rotors.includes(type))
        ? 'none'
        : motion,
    motionWhen: option(conditions, b.motionWhen, 'running'),
    backwards: b.backwards === true,
    onWhen: option(
      { ...triggers, change: '属性值变化', enter: '条件成立', leave: '条件恢复' },
      b.onWhen,
      'click'
    ),
    onDo: option(actions, b.onDo, 'none'),
    payloadText: typeof b.payloadText === 'string' ? b.payloadText.slice(0, 128) : '',
    factor: numeric(b.factor, -1e9, 1e9, 1),
    bias: numeric(b.bias, -1e9, 1e9, 0),
    digits: b.digits == null ? undefined : Math.floor(numeric(b.digits, 0, 6, 1))
  }
}
export function alarmed(p: Behavior, v: number | null | undefined) {
  return !!p.alarmEnabled && v != null && (v >= p.high! || v <= p.low!)
}
export function shouldMove(p: Behavior, v: number | null | undefined) {
  if (p.deviceState?.play !== undefined)
    return p.deviceState.play === true && !!p.motion && p.motion !== 'none'
  return (
    !!p.motion &&
    p.motion !== 'none' &&
    v != null &&
    (p.motionWhen === 'always' || (p.motionWhen === 'alarm' ? alarmed(p, v) : v > 0))
  )
}
// 只在已知状态之间触发边沿，首次采样及断线后首帧不补发业务事件。
export function crossing(p: Behavior, before: number | null, after: number | null) {
  if (before == null || after == null || alarmed(p, before) === alarmed(p, after)) return
  return alarmed(p, after) ? 'alarm' : 'recover'
}
