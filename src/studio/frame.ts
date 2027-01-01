import type { SymbolPen } from '../scene/scene'
import { components, simulate } from '../devices/components.js'
import { createReader, defaultLinks, kindOf } from '../automation/automation'

// 组件设计器、生成预览和离线截图使用同一份模拟报文和联动解析。
export function sampleFrame(p: SymbolPen, active: boolean, message?: unknown) {
  const type = p.type!
  const def = components[type]
  const links = p.linkages ?? defaultLinks(type)
  const data = simulate({ type, id: 'demo' }, 0)
  const properties: Record<string, unknown> = data.properties
  // 设定两组可重复的示例值，再通过实际映射读取，保持预览与图纸的联动语义一致。
  for (const [key, field] of Object.entries(def.fields)) {
    if (!Object.hasOwn(data.properties, key)) continue
    if (field.type === 'boolean') properties[key] = active
    if (field.type === 'number')
      properties[key] = Number(
        (field.min + (field.max - field.min) * (active ? 0.78 : 0.18)).toFixed(field.digits)
      )
  }
  if (def.fields.mode?.type === 'string' && def.fields.mode.values.includes('制冷'))
    data.properties.mode = '制冷'
  data.online = active
  const { state, stale } = createReader(
    { linkages: links },
    1000,
    (s) => s
  )(message === undefined ? data : message, 0)
  const motions = links.filter((r) => r.enabled && state[r.key] && kindOf(r.key) === 'motion')
  return { p, state, stale, links, motions, example: data }
}

export function phasesAt({ state, motions }: ReturnType<typeof sampleFrame>, seconds: number) {
  const phases: Record<string, number> = {}
  for (const r of motions) {
    const rate = r.key === 'spin' ? Number(state.speed ?? 1) : 1
    const pos = ((seconds * rate) / r.period) % 1
    phases[r.key] = r.reverse ? 1 - pos : pos
  }
  return phases
}
