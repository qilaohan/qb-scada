import type { SymbolPen } from '../scene/scene'
import type { Source } from './source'
import { simulate, components } from '../devices/components.js'
import { parseSample } from '../automation/automation'
import { instantiateSource, resolveSource, httpRequest, subscribeSources } from './source'

export function exampleData(p: SymbolPen) {
  return p.sampleJson ? parseSample(p.sampleJson) : simulate(p)
}
export type Field = {
  path: string
  label: string
  value: string
  type: string
  depth: number
  branch: boolean
}
export function fieldsOf(data: unknown, type?: string) {
  const fields: Field[] = []
  function visit(obj: unknown, base: string, depth: number) {
    if (!obj || typeof obj !== 'object' || depth > 12) return
    for (const k in obj) {
      if (fields.length >= 1000) break
      if (!Object.hasOwn(obj, k)) continue
      const value = (obj as Record<string, unknown>)[k]
      const path =
        base +
        (Array.isArray(obj)
          ? '[' + k + ']'
          : /^[\p{L}_][\p{L}\p{N}_-]*$/u.test(k)
            ? '.' + k
            : '[' + JSON.stringify(k) + ']')
      const branch = !!value && typeof value === 'object'
      const meta = type ? components[type]?.fields[k] : undefined
      const known = meta?.path === path
      fields.push({
        path,
        label: known ? k + ' · ' + meta.label : k,
        depth,
        branch,
        value: branch
          ? Array.isArray(value)
            ? '[' + value.length + ']'
            : '{…}'
          : String(value).slice(0, 120) +
            (known && meta.type === 'number' && meta.unit ? ' ' + meta.unit : ''),
        type: branch
          ? Array.isArray(value)
            ? '数组'
            : '对象'
          : value == null
            ? '空值'
            : typeof value === 'boolean'
              ? '布尔'
              : typeof value === 'number'
                ? '数值'
                : '文本'
      })
      if (branch) visit(value, path, depth + 1)
    }
  }
  if (data !== undefined && (!data || typeof data !== 'object'))
    fields.push({
      path: '$',
      label: '$',
      value: String(data).slice(0, 120),
      depth: 0,
      type: typeof data,
      branch: false
    })
  visit(data, '$', 0)
  return fields
}
// 仅在用户点击时取一条报文，切换组件或参数后丢弃迟到的响应。
export function probe(s: Source, id: string, done: (data: unknown, msg: string) => void) {
  if (s.blocked) throw Error('请先在数据源管理中确认并启用连接')
  const instance = instantiateSource(s, id)
  const resolved = resolveSource(instance)
  if (s.type === 'HTTP') httpRequest(resolved)
  let close: (() => void) | undefined
  let stopped = false
  const timer = window.setTimeout(
    () => finish(undefined, '测试超时，请检查地址、认证及根路径'),
    15000
  )
  function stop() {
    stopped = true
    clearTimeout(timer)
    close?.()
  }
  function finish(data: unknown, msg: string) {
    if (stopped) return
    stop()
    done(data, msg)
  }
  try {
    close = subscribeSources(
      [instance],
      (_, data) => finish(data, '已收到设备数据'),
      (_, msg, reset) => {
        if (reset || msg.includes('失败')) finish(undefined, msg)
      }
    )
    if (stopped) close()
  } catch (e) {
    stop()
    throw e
  }
  return stop
}
