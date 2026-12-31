import { makeLink, newEvent } from '../automation/automation'
import { components } from '../devices/components.js'
import type { Kind, SymbolPen } from './scene'
import { drawing, port } from './templates'

const navy = '#183957',
  muted = '#55718b',
  blue = '#1678ac',
  teal = '#088f88',
  orange = '#d65a22'
const fabrication = '钣金焊接生产线',
  assembly = '精密零件装配线',
  warehouse = '包装与立体仓储'
export const factoryTemplates = [
  { name: fabrication, make: fabricationExample },
  { name: assembly, make: assemblyExample },
  { name: warehouse, make: warehouseExample }
]

function factory(title: string, code: string, accent: string) {
  const { device, dataNode, metric, caption, status, separator, pipe, build } = drawing(title)
  function bar(x: number, y: number, w: number, h: number, color: string) {
    device('block', x, y, '分区线', '', color, w, h)
  }
  bar(14, 35, 7, 33, accent)
  caption(title, 143, 34, 231, 30)
  caption(code, 328, 36, 134, 19, muted)
  separator(720, 79, 1420)
  function station(type: Kind, id: string, x: number, y: number, w: number, color = accent) {
    const def = components[type]
    const p = device(type, x, y, def.label, id, color, w, (w * def.height) / def.width)
    const cycle = p.linkages?.find((r) => r.key === 'spin')
    if (cycle) {
      cycle.period = 3.6
      cycle.reverse = type === 'beltLine'
    }
    return p
  }
  function toggle(p: SymbolPen, x: number, y: number) {
    const button = dataNode(device('toggleIcon', x, y, p.name + '启停', '', teal, 51, 27), p)
    button.linkages = [{ ...makeLink('toggleIcon', 'activeState'), path: '$.properties.running' }]
    button.reactions = [{ ...newEvent(), action: 'simulate' }]
  }
  function reading(
    p: SymbolPen,
    key: string,
    x: number,
    y: number,
    w = 255,
    size = 19,
    color = muted
  ) {
    const f = components[p.type!].fields[key]
    return metric(p, key, f.label + '  {value} {unit}', x, y, w, size, color)
  }
  // 物料方向由真实端口连线和独立箭头表示。箭头颜色跟随上游工位。
  function connect(a: SymbolPen, b: SymbolPen, via: { x: number; y: number }[] = []) {
    const reverse = a.x! > b.x!
    const start = port(a, reverse ? 'left' : 'right'),
      end = port(b, reverse ? 'right' : 'left')
    const line = pipe(start, end, '#a9c4d4', via, false)
    line.name = '物料输送'
    line.lineWidth = 3
    const arrow = dataNode(
      device(
        'direction',
        via[0]?.x ?? (start.x + end.x) / 2,
        (start.y + end.y) / 2,
        '物料方向',
        '',
        accent,
        35,
        21
      ),
      a
    )
    arrow.rotate = via.length ? 90 : reverse ? 180 : 0
    arrow.linkages = [
      {
        ...makeLink('direction', 'tint'),
        path: '$.properties.running',
        rows: [{ op: '==', expected: 'true', output: accent }],
        fallback: '#92a3b4'
      }
    ]
  }
  function header(p: SymbolPen, key: string, x: number) {
    reading(p, key, x, 36, 252, 20, navy)
  }
  function summary(p: SymbolPen, key: string, x: number, y: number) {
    caption(p.name!, x - 30, y, 207, 21)
    if (p.type === 'highBayRack') status(p, 'alarm', x + 115, y, '满库', '可用')
    else toggle(p, x + 99, y)
    reading(p, key, x, y + 40)
  }
  return {
    station,
    toggle,
    reading,
    connect,
    header,
    summary,
    bar,
    metric,
    caption,
    status,
    separator,
    build
  }
}

export function fabricationExample() {
  const { station, toggle, connect, bar, caption, metric, status, reading, separator, build } =
    factory(fabrication, 'FAB-01', blue)
  const steps = [
    ['laserCutter', 'LC-01', 'kw', 'speed', '切割'],
    ['servoPress', 'PS-02', 'force', 'rate', '冲压'],
    ['handlingRobot', 'RB-03', 'load', 'cycle', '搬运'],
    ['weldingRobot', 'WS-04', 'current', 'voltage', '焊接'],
    ['visionStation', 'QC-05', 'yieldRate', 'cycle', '视觉']
  ] as const
  bar(720, 432, 1420, 5, '#cbdce9')
  bar(720, 525, 1420, 171, '#e7f0f7')
  separator(720, 630, 1420)
  let last: SymbolPen | undefined
  for (const [i, [type, id, key, second, process]] of steps.entries()) {
    const x = 152 + i * 284
    const p = station(type, id, x, 282, 233)
    if (last) connect(last, p)
    last = p
    caption(id, x, 125, 140, 17, blue)
    caption(p.name!, x, 162, 265, 23)
    if (i) bar(x - 142, 527, 1.5, 127, '#c6d9e7')
    caption(components[type].fields[key].label, x, 473, 222, 18, muted)
    metric(p, key, '{value} {unit}', x, 520, 250, 32, navy)
    reading(p, second, x, 573)
    status(p, 'running', x - 42, 683, '运行中', '已停止', teal, muted)
    toggle(p, x + 68, 683)
    status(p, 'alarm', 520 + 207 * i, 36, process + '报警', process + '正常', orange)
  }
  return build()
}

export function assemblyExample() {
  const { station, header, connect, summary, separator, build } = factory(assembly, 'ASM-02', teal)
  const steps = [
    ['cncMill', 'MC-01', 'rpm'],
    ['handlingRobot', 'RB-02', 'cycle'],
    ['indexTable', 'RT-03', 'rpm'],
    ['screwStation', 'AS-04', 'torque'],
    ['visionStation', 'QC-05', 'yieldRate'],
    ['beltLine', 'CV-06', 'speed'],
    ['agv', 'AGV-07', 'charge'],
    ['highBayRack', 'RK-08', 'occupied']
  ] as const
  separator(679, 436, 1338)
  let last: SymbolPen | undefined
  for (const [i, [type, id, key]] of steps.entries()) {
    const x = 168 + (i < 4 ? i : 7 - i) * 339,
      y = i < 4 ? 220 : 566
    const p = station(type, id, x, y, 247, i < 4 ? teal : blue)
    if (last)
      connect(
        last,
        p,
        i === 4
          ? [
              { x: 1400, y: 220 },
              { x: 1400, y: 566 }
            ]
          : []
      )
    last = p
    summary(p, key, x, y + 107)
    if (type === 'cncMill') header(p, 'feed', 740)
    if (type === 'screwStation') header(p, 'cycle', 1027)
    if (type === 'visionStation') header(p, 'cycle', 1310)
  }
  return build()
}

export function warehouseExample() {
  const { station, header, connect, summary, caption, bar, separator, build } = factory(
    warehouse,
    'WMS-03',
    blue
  )
  const sections = [
    [
      ['rollerLine', 'CV-01', 'speed'],
      ['caseSealer', 'PK-02', 'rate'],
      ['checkweigher', 'WT-03', 'weight'],
      ['palletRobot', 'PL-04', 'rate'],
      ['stretchWrapper', 'FW-05', 'rpm']
    ],
    [
      ['forklift', 'FL-01', 'load'],
      ['agv', 'AGV-02', 'charge'],
      ['stackerCrane', 'SR-03', 'height'],
      ['highBayRack', 'RK-04', 'occupied']
    ]
  ] as const
  separator(720, 445, 1420)
  for (const [row, steps] of sections.entries()) {
    const y = row ? 590 : 237
    const color = row ? teal : blue
    bar(57, y + 28, 94, 272, row ? '#d9efef' : '#dcebf7')
    caption(row ? '入库' : '包装', 57, y + 4, 87, 24, color)
    caption(row ? '存储' : '码垛', 57, y + 48, 87, 24, color)
    let last: SymbolPen | undefined
    for (const [i, [type, id, key]] of steps.entries()) {
      const x = 125 + ((i + 0.5) * 1300) / steps.length
      const p = station(type, id, x, y, row ? 238 : 207, color)
      if (last) connect(last, p)
      last = p
      summary(p, key, x, y + 103)
      if (type === 'highBayRack') header(p, 'temperature', 1302)
      if (type === 'stretchWrapper') header(p, 'tension', 1027)
      if (type === 'caseSealer') header(p, 'tape', 752)
    }
  }
  return build()
}
