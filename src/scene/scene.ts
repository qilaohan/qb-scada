import type { Pen, Point } from '@meta2d/core'
import type { Behavior } from '../automation/behavior'
import type { Source } from '../data/source'
import type { deviceMap } from '../devices/registry.js'
import { calcLineRect, resizePen, updateConnectedLine } from '@meta2d/core/src/models/pen/service.js'
import { generateUUID as uid } from '../id'
import { behavior, numeric } from '../automation/behavior'
import { checkPath } from '../data/path.js'
import { defaultId, sourceList } from '../data/source'
import {
  catalog,
  basicKinds,
  portStyles,
  fittingPorts,
  supportsFlanges
} from '../devices/symbols.js'
import { makeLink, upgrade, defaultLinks } from '../automation/automation'
import { componentSpec } from '../studio/componentSpec.js'

export type Kind = keyof typeof deviceMap
export type SymbolPen = Pen &
  Behavior & {
    fontPx?: number
    hideName?: boolean
    showFlanges?: boolean
    portStyles?: ReturnType<typeof portStyles>
    flat?: boolean
    component?: ReturnType<typeof componentSpec>
    sampleType?: Kind
    captionColor?: string
    phase?: number
    sample?: number
    unit?: string
    binding?: string
    sourceId?: string
    tint?: string
    live?: number | null
  }
export const paperDefaults = {
  background: '#f4f8fc',
  grid: true,
  snap: false,
  step: 24,
  flat: false
}
export type Scene = {
  sources?: Source[]
  paper?: typeof paperDefaults
  version: 1
  name: string
  pens: SymbolPen[]
}
export const isKind = (type: string): type is Kind => Object.hasOwn(catalog, type)
// 属性栏修改坐标时与拖拽共用引擎的锚点几何算法，单独设置 x/y 不会更新端点。
export function geometryChanges(pens: Map<string, Pen>, id: string, key: string, value: number) {
  const current = pens.get(id)!
  const node = structuredClone(current)
  const map = new Map(pens)
  map.set(id, node)
  // 设备锚点保存在未旋转坐标系中，Meta2d 根据 rotate 计算连线路径和拾取区域。
  if (key === 'rotate') node.rotate = ((value % 360) + 360) % 360
  else resizePen(map, { ...current, [key]: value }, current, node)
  const lines = new Set(node.connectedLines?.map((line) => line.penId))
  const changes = [node]
  for (const lineId of lines) {
    const line = pens.get(lineId)
    if (line) changes.push(updateConnectedLine(structuredClone(line), map))
  }
  return changes.map(({ id, x, y, width, height, ex, ey, pivot, anchors, rotate }) => ({
    id,
    ...(key === 'rotate' && id === current.id ? { rotate } : {}),
    x,
    y,
    width,
    height,
    ex,
    ey,
    pivot,
    anchors
  }))
}
export function makeNode(
  type: Kind,
  cx: number,
  cy: number,
  name?: string,
  binding = '',
  sample?: number
): SymbolPen {
  const [label, w, h, unit, value] = catalog[type]
  const fitting = Object.hasOwn(fittingPorts, type)
    ? fittingPorts[type as keyof typeof fittingPorts]
    : undefined
  const width = Number(w),
    height = Number(h)
  return {
    type,
    id: uid(),
    name: name || String(label),
    hideName: !!fitting || (basicKinds.has(type) && type !== 'label'),
    showFlanges: supportsFlanges(type),
    x: cx - width / 2,
    y: cy - height / 2,
    rotate: 0,
    width,
    height,
    sample: sample ?? Number(value),
    unit: String(unit),
    binding,
    sourceId: defaultId,
    tint: String(catalog[type][5]),
    fontPx: type === 'label' ? 22 : type === 'meter' ? 26 : 14,
    ...behavior({ onDo: fitting || basicKinds.has(type) ? 'none' : 'detail' }, type),
    category: 0,
    anchors: fitting
      ? fitting.map(({ id, x, y }) => ({ id, x: cx - width / 2 + x, y: cy - height / 2 + y }))
      : [
          { id: 'left', x: cx - width / 2, y: cy },
          { id: 'right', x: cx + width / 2, y: cy },
          { id: 'top', x: type === 'chiller' ? cx - 42 : cx, y: cy - height / 2 },
          { id: 'bottom', x: cx, y: cy + height / 2 },
          ...(type === 'plateHX'
            ? [-48, 48].flatMap((dy, i) => [
                { id: 'primary' + i, x: cx - width / 2, y: cy + dy },
                { id: 'secondary' + i, x: cx + width / 2, y: cy + dy }
              ])
            : []),
          ...(type === 'refillTank' ? [{ id: 'out2', x: cx + width / 2, y: cy + 36 }] : []),
          ...(type === 'coilSection' ? [{ id: 'out2', x: cx + 28, y: cy + height / 2 }] : []),
          ...(type === 'waterActuator' ? [{ id: 'out2', x: cx + 28, y: cy - height / 2 }] : []),
          ...(type === 'chiller' ? [{ id: 'return', x: cx + 42, y: cy - height / 2 }] : [])
        ]
  }
}

// 不允许原始 Meta2d 配置直接进入 open，包括脚本、事件、URL 和外部资源。
const str = (s: unknown) => (typeof s === 'string' ? s.slice(0, 128) : '')
function num(value: unknown) {
  if (typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > 1000000)
    throw Error('数值或坐标超出范围')
  return value
}
function point(a: Point): Point {
  return {
    id: str(a.id) || uid(),
    x: num(a.x),
    y: num(a.y),
    connectedPen: str(a.connectedPen) || undefined,
    connectedAnchor: str(a.connectedAnchor) || undefined
  }
}
function color(s: unknown, fallback: string) {
  return /^#[0-9a-f]{6}$/i.test(str(s)) ? str(s) : fallback
}
export function scene(raw: Scene, full = false): Scene {
  if (raw.version !== 1 || !Array.isArray(raw.pens) || raw.pens.length > 2000)
    throw Error('请选用版本 1 的组态文件，图元不超过 2000 个')
  const nodes = new Map<string, SymbolPen>()
  const ids = new Set<string>()
  const pens = raw.pens.map((p): SymbolPen => {
    const id = str(p.id),
      type = str(p.type),
      name = str(p.name),
      binding = typeof p.binding === 'string' ? p.binding : '',
      sourceId = p.sourceId === undefined ? defaultId : str(p.sourceId)
    checkPath(binding)
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(sourceId)) throw Error('无效的数据源引用')
    if (
      !id ||
      id in Object.prototype ||
      ids.has(id) ||
      !Array.isArray(p.anchors) ||
      p.anchors.length > 256
    )
      throw Error('图元编号或锚点无效')
    ids.add(id)
    const anchors = p.anchors.map(point)
    if (type === 'line' || type === 'orthogonal') {
      if (anchors.length < 2) throw Error('管线缺少端点')
      const line: SymbolPen = {
        id,
        name: name || '管线',
        type,
        category: 1,
        binding,
        sourceId,
        sample: num(p.sample ?? 1),
        ...behavior(p, type),
        anchors,
        color: color(p.color, '#48bfe9'),
        lineWidth: Math.max(1, Math.min(24, num(p.lineWidth ?? 5))),
        lineCap: 'round'
      }
      Object.assign(line, upgrade({ ...p, ...line }))
      calcLineRect(line)
      return line
    }
    if (!isKind(type) || num(p.width) <= 0 || num(p.height) <= 0)
      throw Error('存在不支持的图元或尺寸')
    const node: SymbolPen = {
      id,
      name,
      type,
      category: 0,
      x: num(p.x),
      y: num(p.y),
      width: p.width,
      height: p.height,
      rotate: num(p.rotate ?? 0),
      flipX: p.flipX === true,
      flipY: p.flipY === true,
      binding,
      sourceId,
      unit: str(p.unit),
      sample: num(p.sample ?? 0),
      ...behavior(p, type),
      fontPx: numeric(p.fontPx, 8, 64, type === 'label' ? 22 : type === 'meter' ? 26 : 14),
      hideName: p.hideName === true,
      showFlanges: supportsFlanges(type) && p.showFlanges !== false,
      component: p.component ? componentSpec(p.component, type) : undefined,
      sampleType:
        basicKinds.has(type) &&
        p.sampleType &&
        !basicKinds.has(p.sampleType) &&
        isKind(p.sampleType)
          ? p.sampleType
          : undefined,
      captionColor: color(p.captionColor, '#243f5b'),
      tint: color(p.tint, String(catalog[type][5])),
      anchors: anchors.map(({ x, y, id }) => ({ x, y, id })),
      connectedLines: []
    }
    Object.assign(node, upgrade({ ...p, ...node }))
    nodes.set(id, node)
    return node
  })
  for (const line of pens.filter((p) => p.category === 1)) {
    for (const a of line.anchors!) {
      if (!a.connectedPen) continue
      const node = nodes.get(a.connectedPen)
      if (!node?.anchors?.some((pt) => pt.id === a.connectedAnchor))
        throw Error('管线未连接到有效设备端口')
      node.connectedLines!.push({ penId: line.id!, penAnchor: a.id!, anchor: a.connectedAnchor! })
    }
  }
  const cfg = raw.paper
  return {
    sources: sourceList(raw.sources, full),
    paper: {
      background: color(cfg?.background, paperDefaults.background),
      grid: cfg?.grid !== false,
      snap: cfg?.snap === true,
      flat: cfg?.flat === true,
      step: numeric(cfg?.step, 8, 100, 24)
    },
    version: 1,
    name: str(raw.name) || '未命名画面',
    pens
  }
}

function reading(x: number, y: number, title: string, key: string, value: number, unit: string) {
  const p = makeNode('label', x, y, title + '  {value} {unit}', key, value)
  p.width = 220
  p.x = x - 110
  p.anchors![0].x = x - 110
  p.anchors![1].x = x + 110
  p.fontPx = 18
  p.unit = unit
  return p
}

export function customNode(input: unknown) {
  const spec = componentSpec(input)
  const p = makeNode(spec.profile, 0, 0, spec.name)
  const width = spec.width,
    height = spec.height
  for (const a of p.anchors!) {
    a.x *= width / p.width!
    a.y *= height / p.height!
  }
  const links = defaultLinks(spec.profile)
  Object.assign(p, {
    x: -width / 2,
    y: -height / 2,
    width,
    height,
    component: spec,
    linkages: links
  })
  return scene({ version: 1, name: spec.name, pens: [p] }).pens[0]
}
export function waterExample() {
  const start = makeNode('tank', 105, 252, '原水罐  T-01', 'level')
  const end = makeNode('tank', 815, 252, '清水罐  T-02', 'output', 42)
  const lines: SymbolPen[] = []
  const equipment: SymbolPen[] = []
  function pipe(from: SymbolPen, to: SymbolPen, bend?: number) {
    const a = from.anchors![1],
      b = to.anchors![0]
    const anchors = [
      { ...a, id: 'a', connectedPen: from.id, connectedAnchor: a.id },
      ...(bend
        ? [
            { x: bend, y: a.y },
            { x: bend, y: b.y }
          ]
        : []),
      { ...b, id: 'b', connectedPen: to.id, connectedAnchor: b.id }
    ]
    lines.push({ id: uid(), type: 'line', category: 1, anchors, lineWidth: 6, color: '#4baed4' })
  }
  for (const [i, y] of [156, 348].entries()) {
    const pump = makeNode('pump', 362, y, '供水泵  P-0' + (i + 1), i ? 'pumpB' : 'pumpA', 1 - i)
    const valve = makeNode('valve', 565, y, '阀门  V-0' + (i + 1), i ? 'pumpB' : 'valve', 1 - i)
    equipment.push(pump, valve)
    pipe(start, pump, 242)
    pipe(pump, valve)
    pipe(valve, end, 682)
  }
  return scene({
    version: 1,
    name: '循环供水系统',
    pens: [
      ...lines,
      start,
      end,
      ...equipment,
      reading(105, 48, '出口压力', 'pressure', 0.38, 'MPa'),
      reading(815, 48, '瞬时流量', 'flow', 83.5, 'm³/h'),
      makeNode('label', 460, 37, '循环供水系统'),
      {
        ...makeNode('statusDot', 382, 475),
        linkages: [
          {
            ...makeLink('statusDot', 'tint'),
            path: 'pumpA',
            rows: [{ op: '==', expected: 'true', output: '#079d82' }],
            fallback: '#8094ab'
          }
        ]
      },
      makeNode('label', 466, 475, '主泵运行')
    ]
  })
}
export function example() {
  const lines: SymbolPen[] = []
  function device(k: Kind, x: number, y: number, name: string, binding: string, sample = 1) {
    return { ...makeNode(k, x, y, name, binding, sample), motion: 'spin' as const }
  }
  const a = device('tower', 106, 174, '冷却塔  CT-01', 'tower')
  const b = device('chiller', 485, 300, '冷水机组  CH-01', 'chiller')
  const c = device('ahu', 856, 174, '空调机组  AHU-01', 'ahu')
  const p = device('pump', 253, 399, '冷却泵  P-01', 'pumpA')
  const q = device('pump', 716, 399, '冷冻泵  P-02', 'pumpC')
  const valve = makeNode('valve', 675, 174, '电动阀  V-01', 'valve')
  const left = '#10a69e',
    right = '#338de4',
    hot = '#df8a3e'
  function connect(
    src: SymbolPen,
    i: number,
    dst: SymbolPen,
    j: number,
    via: number[][],
    color: string,
    binding: string
  ) {
    const from = src.anchors![i],
      to = dst.anchors![j]
    const anchors = [
      { ...from, id: 'a', connectedPen: src.id, connectedAnchor: from.id },
      ...via.map(([x, y]) => ({ x, y })),
      { ...to, id: 'b', connectedPen: dst.id, connectedAnchor: to.id }
    ]
    lines.push({
      id: uid(),
      type: 'line',
      name: color === hot ? '回水管' : '供水管',
      category: 1,
      anchors,
      lineWidth: 9,
      color,
      binding,
      motion: 'flow',
      period: 1.4
    })
  }
  connect(
    b,
    2,
    a,
    1,
    [
      [443, 112],
      [272, 112],
      [272, 174]
    ],
    hot,
    'pumpA'
  )
  connect(a, 3, p, 0, [[106, 399]], left, 'pumpA')
  connect(
    p,
    1,
    b,
    0,
    [
      [343, 399],
      [343, 300]
    ],
    left,
    'pumpA'
  )
  connect(
    b,
    1,
    q,
    0,
    [
      [626, 300],
      [626, 399]
    ],
    right,
    'pumpC'
  )
  connect(q, 1, c, 3, [[856, 399]], right, 'pumpC')
  connect(c, 0, valve, 1, [], hot, 'valve')
  connect(
    valve,
    0,
    b,
    4,
    [
      [591, 174],
      [591, 112],
      [527, 112]
    ],
    hot,
    'valve'
  )
  const meter = (
    x: number,
    name: string,
    key: string,
    value: number,
    unit: string,
    tint: string
  ) => ({ ...reading(x, 561, name, key, value, unit), tint, digits: 1 })
  return scene({
    version: 1,
    name: '中央空调冷站',
    pens: [
      ...lines,
      { ...makeNode('label', 485, 26, '中央空调冷站 · 水系统'), tint: '#244464', fontPx: 24 },
      a,
      b,
      c,
      p,
      q,
      valve,
      meter(125, '冷却水温度', 'cooling', 28.4, '℃', left),
      {
        ...meter(365, '冷冻水供温', 'supply', 7.2, '℃', right),
        alarmEnabled: true,
        low: 4,
        high: 12
      },
      meter(605, '冷冻水回温', 'returnTemp', 12.6, '℃', hot),
      meter(845, '瞬时流量', 'flow', 83.5, 'm³/h', '#3870ad')
    ]
  })
}
