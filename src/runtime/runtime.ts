import type { DeviceState, Behavior } from '../automation/behavior'
import type { Source } from '../data/source'
import type { SymbolPen } from '../scene/scene'
import type { Reaction } from '../automation/automation'
import { alarmed, crossing, hasBinding } from '../automation/behavior'
import {
  defaultId,
  defaultSource,
  subscribeSources,
  usesDevice,
  instantiateSource,
  devicePath,
  resolveSource,
  httpRequest
} from '../data/source'

import { createReader, kindOf } from '../automation/automation'
import { simulate } from '../devices/components.js'
export type SimulationSettings = { running?: boolean; opened?: boolean; opening?: number }
export function simulationKey(p: SymbolPen) {
  return JSON.stringify([p.sourceId ?? defaultId, p.externalId || p.id])
}
export type Interaction = {
  id: string
  name: string
  key: string
  sourceId: string
  sourceName: string
  deviceId: string
  binding: string
  value: number | null
  attributeValue?: unknown
  unit: string
  alarm: boolean
  when: Behavior['onWhen']
}
export function interaction(p: SymbolPen, when: Behavior['onWhen'], source?: Source): Interaction {
  const value = hasBinding(p) ? (p.live ?? null) : (p.sample ?? null)
  return {
    id: p.id!,
    name: p.deviceState?.name || p.name || '管线',
    key: p.payloadText || '',
    sourceId: p.sourceId ?? defaultId,
    sourceName: source?.name || '',
    deviceId: p.externalId || source?.deviceId || '',
    binding: p.binding || '',
    value,
    unit: p.unit || '',
    alarm: alarmed(p, value),
    when
  }
}
type Update = {
  id: string
  live?: number | null
  phases?: Record<string, number>
  deviceState?: DeviceState
  lift?: number
}
export function run(
  pens: SymbolPen[],
  sources: Source[],
  options: {
    update: (changes: Update[]) => void
    status: (id: string, s: string) => void
    count: (n: number, alerts: number) => void
    simulation?: Map<string, SimulationSettings>
    hostSources?: Set<string>
    accept?: (push: (sourceId: string, packet: unknown, deviceId?: string) => void) => void
    fire: (pen: SymbolPen, when: Behavior['onWhen'], event?: Reaction, raw?: unknown) => void
  }
) {
  const moving = pens.filter((p) =>
    p.linkages?.some(
      (r) =>
        r.enabled && (['gate', 'reverse', 'speed'].includes(r.key) || kindOf(r.key) === 'motion')
    )
  )
  const groups = new Map<
    string,
    Array<{
      p: SymbolPen
      sample?: unknown
      read: ReturnType<typeof createReader>
      last: number
      value: number | null
    }>
  >()
  const instances = new Map<string, Source>()
  const templates = new Map(sources.map((s) => [s.id, s]))
  for (const p of pens.filter(hasBinding)) {
    const base = p.sourceId ?? defaultId
    const source = templates.get(base)
    const external = p.externalId ?? ''
    const host = options.hostSources?.has(base)
    const id = host || (source && usesDevice(source)) ? base + ':' + external : base
    const path = (v?: string) => devicePath(v, external)
    try {
      const point = {
        p,
        sample: source?.type === '模拟数据' && p.sampleJson ? JSON.parse(p.sampleJson) : undefined,
        last: 0,
        value: null,
        read: createReader(p, (source?.timeout ?? 0) * 1000, path)
      }
      if (host) {
        instances.set(id, { ...defaultSource(), type: 'HTTP', blocked: true, id })
      } else if (source && !instances.has(id)) {
        const instance = { ...instantiateSource(source, external), id }
        if (!source.blocked) {
          const resolved = resolveSource(instance)
          if (instance.type === 'HTTP') httpRequest(resolved)
        }
        instances.set(id, instance)
      }
      const group = groups.get(id) ?? []
      group.push(point)
      groups.set(id, group)
    } catch (e) {
      options.update([{ id: p.id!, live: null, deviceState: { play: null, indicator: null } }])
      options.status(
        base + ':' + (external || p.name || '未填 ID') + ':' + p.id!.slice(0, 5),
        e instanceof Error ? e.message : '设备参数无效'
      )
    }
  }
  const used = [...instances.values()]
  const lastPacket = new Map<string, number>()

  const timeouts = new Map(used.map((s) => [s.id, s.timeout * 1000]))
  const counters = new Map<string, [number, number]>()
  let missing = 0,
    total = 0
  options.count(0, 0)
  function receive(id: string, data?: unknown, reset = false) {
    const now = Date.now(),
      changes: Update[] = []
    if (reset) lastPacket.delete(id)
    if (data !== undefined) lastPacket.set(id, now)
    const simulated = instances.get(id)?.type === '模拟数据'
    let stale = 0
    let alarms = 0
    for (const point of groups.get(id) ?? []) {
      const { p, value } = point
      const frame =
        simulated && data !== undefined
          ? (point.sample ?? {
              ...(data as object),
              ...simulate(p, now / 1000, options.simulation?.get(simulationKey(p)))
            })
          : data
      const { state, fired, stale: missingPaths } = point.read(frame, now, reset)
      stale += missingPaths
      const next = typeof state.value === 'number' ? state.value : null
      const previousExpired = now - point.last >= (timeouts.get(id) ?? 0)
      if (next !== null) point.last = now
      const edge = crossing(p, previousExpired ? null : value, next)
      if (reset || value !== next || JSON.stringify(state) !== JSON.stringify(p.deviceState))
        changes.push({ id: p.id!, live: p.binding ? next : undefined, deviceState: state })
      point.value = next
      for (const { e, v } of fired)
        options.fire({ ...p, live: next, deviceState: state }, e.when, e, v)
      if (alarmed(p, next)) alarms++
      if (edge) options.fire({ ...p, live: next, deviceState: state }, edge)
    }
    if (changes.length) options.update(changes)
    const [previousMissing, previousAlarms] = counters.get(id) ?? [0, 0]
    if (previousMissing === stale && previousAlarms === alarms) return
    missing += stale - previousMissing
    total += alarms - previousAlarms
    counters.set(id, [stale, alarms])
    options.count(missing, total)
  }
  for (const id of groups.keys()) {
    receive(id, undefined, true)
    if (!timeouts.has(id)) options.status(id, '缺少数据源')
  }
  function offline(id: string) {
    const last = lastPacket.get(id)
    return last !== undefined && Date.now() - last >= (timeouts.get(id) ?? 0)
  }
  options.accept?.((sourceId, packet, deviceId) => {
    if (!options.hostSources?.has(sourceId)) throw Error('未配置宿主数据源')
    const prefix = sourceId + ':'
    for (const id of groups.keys())
      if (deviceId === undefined ? id.startsWith(prefix) : id === prefix + deviceId)
        receive(id, packet)
  })
  const close = subscribeSources(
    used.filter((s) => !s.id.includes(':') || !options.hostSources?.has(s.id.split(':')[0])),
    receive,
    (id, state, reset) => {
      options.status(id, !reset && offline(id) ? '报文超时' : state)
      if (reset) receive(id, undefined, true)
    }
  )
  const timer = window.setInterval(() => {
    for (const id of groups.keys()) {
      receive(id)
      if (offline(id)) options.status(id, '报文超时')
    }
  }, 1000)
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')

  let previous = performance.now() / 1000
  const animate = moving.length
    ? window.setInterval(() => {
        if (document.hidden) return
        const now = performance.now() / 1000,
          changes: Update[] = []
        const dt = now - previous
        previous = now
        for (const p of moving) {
          const id = p.id!
          const patch: Update = { id }
          const gate = p.deviceState?.gate
          if (gate != null) {
            const target = Number(gate),
              current = p.lift ?? 0
            const step = dt / (p.linkages?.find((r) => r.key === 'gate')?.period || 2)
            if (current !== target)
              patch.lift = reduce.matches
                ? target
                : current + Math.sign(target - current) * Math.min(step, Math.abs(target - current))
          }
          const phases: Record<string, number> = {}
          const motor = p.category === 1 ? 'flow' : 'spin'
          const driver = p.linkages?.find((r) => r.enabled && r.key === motor)
          for (const r of p.linkages ?? []) {
            const implicit =
              !driver &&
              (r.key === 'speed' || (r.key === 'reverse' && p.deviceState?.speed == null))
            if (
              !r.enabled ||
              (implicit ? p.deviceState?.[r.key] == null : !p.deviceState?.[r.key]) ||
              (!implicit && kindOf(r.key) !== 'motion') ||
              reduce.matches
            )
              continue
            const key = implicit ? motor : r.key
            const rate = ['spin', 'flow'].includes(key)
              ? Number(p.deviceState?.speed === null ? 0 : (p.deviceState?.speed ?? 1))
              : 1
            const direction = r.reverse !== !!(key === 'flow' && p.deviceState?.reverse) ? -1 : 1
            phases[key] =
              ((((p.phases?.[key] ?? 0) + (dt * rate * direction) / r.period) % 1) + 1) % 1
          }
          if (Object.keys(phases).length || Object.keys(p.phases ?? {}).length)
            patch.phases = phases
          if ('phases' in patch || 'lift' in patch) changes.push(patch)
        }
        if (changes.length) options.update(changes)
      }, 80)
    : undefined
  return () => {
    close()
    clearInterval(timer)
    clearInterval(animate)
    options.update(
      pens
        .filter((p) => hasBinding(p) || p.motion !== 'none')
        .map((p) => ({
          id: p.id!,
          live: undefined,
          phases: undefined,
          deviceState: undefined,
          lift: undefined
        }))
    )
  }
}
