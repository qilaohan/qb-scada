import type { Kind, SymbolPen } from './scene'
import { generateUUID as uid } from '../id'
import { defaultLinks, makeLink, newEvent } from '../automation/automation'
import { components } from '../devices/components.js'
import { makeNode, scene } from './scene'

import { basicKinds } from '../devices/symbols.js'

const hot = '#e7894e',
  cold = '#349cd4',
  fresh = '#14a99b',
  navy = '#183957',
  muted = '#526f89',
  green = '#079d82',
  amber = '#d65a22'
const point = (x: number, y: number) => ({ x, y })
type End = ReturnType<typeof point> & { connectedPen?: string; connectedAnchor?: string }
export function port(node: SymbolPen, id: string): End {
  const p = node.anchors!.find((a) => a.id === id)!
  return { x: p.x, y: p.y, connectedPen: node.id, connectedAnchor: id }
}

export function drawing(name: string) {
  const nodes: SymbolPen[] = [],
    lines: SymbolPen[] = []
  function device(
    type: Kind,
    x: number,
    y: number,
    label: string,
    id = '',
    tint?: string,
    width?: number,
    height?: number
  ) {
    const p = makeNode(type, x, y, label)
    const w = width ?? p.width!,
      h = height ?? p.height!
    for (const a of p.anchors!) {
      a.x = x + ((a.x - x) * w) / p.width!
      a.y = y + ((a.y - y) * h) / p.height!
    }
    Object.assign(p, {
      x: x - w / 2,
      y: y - h / 2,
      width: w,
      height: h,
      hideName: type !== 'label',
      externalId: id,
      linkages: defaultLinks(type)
    })
    if (tint) p.tint = tint
    if (basicKinds.has(type) || type === 'teeJoint') p.reactions = []
    nodes.push(p)
    return p
  }
  function caption(label: string, x: number, y: number, width: number, font = 18, tint = navy) {
    const p = device('label', x, y, label, '', tint, width, 44)
    p.fontPx = font
    return p
  }
  // 指标与设备只共享数据源、设备 ID 和字段，保留各自的图层、位置和样式。
  function dataNode(p: SymbolPen, owner: SymbolPen) {
    p.sourceId = owner.sourceId
    p.externalId = owner.externalId
    p.sampleType = owner.type as Kind
    return p
  }
  function metric(
    owner: SymbolPen,
    field: string,
    label: string,
    x: number,
    y: number,
    width = 162,
    font = 18,
    tint = navy
  ) {
    const f = components[owner.type!].fields[field]
    if (f.type !== 'number') throw Error('数值指标需要数值字段 ' + field)
    const p = dataNode(caption(label, x, y, width, font, tint), owner)
    const rule = {
      ...makeLink('label', 'value'),
      path: f.path,
      unit: f.unit,
      digits: f.digits,
      min: f.min,
      max: f.max
    }
    p.linkages = [rule]
    p.sample = (f.min + f.max) / 2
    const dial = owner.linkages?.find((r) => r.key === 'value')
    if (dial) Object.assign(dial, { path: f.path, min: f.min, max: f.max })
    return p
  }
  function status(
    owner: SymbolPen,
    field: string,
    x: number,
    y: number,
    yes: string,
    no: string,
    active = amber,
    inactive = green
  ) {
    const path = components[owner.type!].fields[field].path
    const dot = dataNode(
      device('statusDot', x - 42, y, field + ' 状态', '', inactive, 21, 21),
      owner
    )
    const label = dataNode(caption(no, x + 12, y, 94, 18, inactive), owner)
    const color = {
      ...makeLink('statusDot', 'tint'),
      path,
      rows: [{ op: '==', expected: 'true', output: active }],
      fallback: inactive
    }
    dot.linkages = [color]
    label.linkages = [
      {
        ...makeLink('label', 'text'),
        path,
        mode: 'match',
        rows: [{ op: '==', expected: 'true', output: yes }],
        fallback: no
      },
      color
    ]
  }
  function separator(x: number, y: number, w: number) {
    device('block', x, y, '分隔线', '', '#bfd0de', w, 1.5)
  }
  function pipe(from: End, to: End, color: string, via: End[] = [], flow = true, circuit?: string) {
    const anchors = [from, ...via, to].map((a) => ({ ...a, id: uid() }))
    const controller = nodes.find(
      (n) =>
        (n.id === from.connectedPen || n.id === to.connectedPen) &&
        ['loopPump', 'refillPump', 'wastePump', 'solenoid'].includes(n.type!)
    )
    const rule = makeLink('line', 'flow')
    rule.period = 1.3
    if (!controller && !circuit) rule.mode = 'always'
    else if (controller?.type === 'solenoid') rule.path = '$.properties.opened'
    lines.push({
      type: 'line',
      category: 1,
      id: uid(),
      name: '工艺管线',
      lineWidth: 7,
      color,
      anchors,
      externalId: circuit ?? controller?.externalId,
      linkages: flow ? [rule] : []
    })
    return lines[lines.length - 1]
  }
  function row(start: End, segments: SymbolPen[], end: End, color: string, reverse = false) {
    let last = start
    const circuit = nodes.find(
      (p) => p.type === 'plateHX' && (p.id === start.connectedPen || p.id === end.connectedPen)
    )?.externalId
    const link = (a: End, b: End) =>
      pipe(reverse ? b : a, reverse ? a : b, color, [], true, circuit)
    for (const p of segments) {
      link(last, port(p, 'left'))
      last = port(p, 'right')
    }
    link(last, end)
  }

  const build = () =>
    scene({
      version: 1,
      name,
      paper: { background: '#f3f7fb', grid: false, snap: false, step: 20, flat: false },
      pens: [...lines, ...nodes]
    })
  return { device, caption, metric, dataNode, status, separator, pipe, row, build }
}
export function hydronicExample() {
  const { device: d, caption, metric, separator, pipe, row, build } = drawing('给排水与换热系统')
  caption('给排水与换热系统', 143, 24, 274, 29)
  for (const [i, [name, color]] of (
    [
      ['供水', hot],
      ['回水', cold],
      ['补水', fresh]
    ] as const
  ).entries()) {
    d('roundRect', 1024 + 134 * i, 24, name + '图例', '', color, 42, 7)
    caption(name, 1080 + 134 * i, 24, 70, 17, muted)
  }
  separator(690, 58, 1370)
  const connections: SymbolPen[] = []
  for (const [i, y] of [202, 474].entries()) {
    const id = 'HX-0' + (i + 1)
    const top = y - 48,
      bottom = y + 48
    const hx = d('plateHX', 529, y, i + 1 + ' 号换热器', id)
    caption('0' + (i + 1) + '  板式换热器', 529, y + 99, 181, 18)
    const meter = (x: number, secondary = false) => {
      const m = d('heatCounter', x, top, '热量表', id, undefined, 111, 96)
      metric(m, secondary ? 'secondaryFlow' : 'flow', '流量  {value} {unit}', x, top - 75, 190)
      metric(m, 'heat', '热功率  {value} {unit}', x, top + 40, 175, 16, muted)
      return m
    }
    const sensor = (x: number, field: string, isTop: boolean) => {
      const pressure = field.endsWith('Pressure')
      const title = (isTop ? '供' : '回') + (pressure ? '压' : '温')
      const p = d(pressure ? 'pipePressure' : 'pipeTemperature', x, isTop ? top : bottom, title, id)
      metric(p, field, title + '  {value} {unit}', x, isTop ? top - 75 : bottom + 49, 155)
      return p
    }
    const valve = d(
      'regulatingValve',
      86,
      bottom,
      '电动调节阀',
      'CV-0' + (i + 1),
      undefined,
      101,
      97
    )
    metric(valve, 'opening', '开度  {value} {unit}', 86, bottom + 49)
    const pump = d('loopPump', 733, bottom, '循环泵', id, undefined, 112, 96)
    metric(pump, 'frequency', '循环泵  {value} {unit}', 733, bottom + 49, 190)
    const filter = d('pipeStrainer', 1145, bottom, '回水过滤器', 'FLT-0' + (i + 1))
    metric(filter, 'differential', '压差  {value} {unit}', 1145, bottom + 49)
    const joint = d('teeJoint', 1252, bottom, '回水三通', '', cold)
    connections.push(joint)
    row(
      point(5, top),
      [meter(86), sensor(237, 'supplyPressure', true), sensor(376, 'primaryIn', true)],
      port(hx, 'primary0'),
      hot
    )
    row(
      point(5, bottom),
      [valve, sensor(237, 'returnPressure', false), sensor(376, 'primaryOut', false)],
      port(hx, 'primary1'),
      cold,
      true
    )
    row(
      port(hx, 'secondary0'),
      [meter(733, true), sensor(877, 'supplyPressure', true), sensor(1012, 'secondaryOut', true)],
      point(1270, top),
      hot
    )
    row(
      port(hx, 'secondary1'),
      [
        pump,
        sensor(877, 'returnPressure', false),
        sensor(1012, 'secondaryIn', false),
        filter,
        joint
      ],
      point(1270, bottom),
      cold,
      true
    )
    caption('供水 →', 1321, top, 100, 19, '#ba561d')
    caption('← 回水', 1321, bottom, 100, 19, '#167ab2')
  }
  caption('水源与补水', 85, 615, 170, 22)
  caption('变频补水泵组', 709, 615, 210, 22)
  caption('集水坑排水', 1106, 615, 200, 22)
  const tank = d('refillTank', 455, 747, '补水箱', 'TK-01')
  const well = d('artesian', 72, 792, '自流井', 'W-01')
  const feed = d('teeJoint', 326, 747, '进水三通', '', fresh)
  caption('自来水', 53, 684, 105, 18, muted)
  const valve = d('solenoid', 225, 684, '进水电磁阀', 'SV-01')
  pipe(point(108, 684), port(valve, 'left'), fresh)
  pipe(port(valve, 'right'), port(feed, 'top'), fresh, [point(326, 684)])
  const meter = d('pipeMeter', 225, 792, '管道水表', 'WM-01')
  pipe(port(well, 'right'), port(meter, 'left'), fresh)
  pipe(port(meter, 'right'), port(feed, 'bottom'), fresh, [point(326, 792)])
  pipe(port(feed, 'right'), port(tank, 'left'), fresh)
  metric(well, 'level', '井液位  {value} {unit}', 72, 860, 144)
  metric(meter, 'flow', '流量  {value} {unit}', 225, 860, 170)
  metric(tank, 'level', '水箱液位  {value} {unit}', 455, 836, 223)
  const merge = d('teeJoint', 868, 697, '补水汇合点', '', fresh)
  for (const [i, y] of [697, 808].entries()) {
    const pump = d('refillPump', 709, y, i + 1 + ' 号补水泵', 'BP-0' + (i + 1), undefined, 113, 100)
    const start = port(tank, i ? 'out2' : 'right')
    pipe(start, port(pump, 'left'), fresh, [point(580, start.y), point(580, y)])
    pipe(port(pump, 'right'), port(merge, i ? 'bottom' : 'left'), fresh, i ? [point(868, y)] : [])
    metric(pump, 'frequency', i + 1 + ' 号泵  {value} {unit}', 709, y + 54, 200)
  }
  pipe(port(merge, 'top'), port(connections[1], 'bottom'), fresh, [
    point(868, 594),
    point(1252, 594)
  ])
  pipe(port(connections[1], 'top'), port(connections[0], 'bottom'), fresh, [
    point(1252, 479),
    point(1385, 479),
    point(1385, 310),
    point(1252, 310)
  ])
  const pit = d('sumpPit', 1035, 753, '集水坑', 'PIT-01')
  const drain = d('wastePump', 1252, 753, '排水泵', 'DP-01')
  pipe(port(pit, 'right'), port(drain, 'left'), cold)
  pipe(port(drain, 'right'), point(1385, 753), cold)
  metric(pit, 'level', '集水坑液位  {value} {unit}', 1035, 836, 225)
  metric(drain, 'frequency', '排水泵  {value} {unit}', 1252, 836, 200)
  return build()
}

export function ventilationExample() {
  const {
    device: d,
    caption,
    metric,
    dataNode,
    status,
    separator,
    pipe,
    build
  } = drawing('新风机系统')
  caption('新风机系统', 105, 29, 200, 30)
  caption('FA-01', 250, 30, 96, 22, muted)
  separator(701, 65, 1380)
  const y = 274
  const damper = d('outsideDamper', 209, y, '新风阀', 'FA-01')
  const coil = d('coilSection', 705, y, '制冷 / 制暖段', 'VA-01')
  const blower = d('supplyBlower', 964, y, '送风机 · 电气控制箱', 'FA-01')
  const probe = d('ductProbe', 1201, y, '温湿度探头', 'TH-01')
  status(blower, 'running', 1324, 29, '运行中', '已停止', green, muted)
  for (const [i, x] of [370, 530].entries()) {
    const id = 'DP-0' + (i + 1)
    const filter = d(i ? 'fineScreen' : 'preScreen', x, y, i ? '中效滤网' : '初效滤网', id)
    const dp = d('airDP', x - 33, 125, '压差开关', id, undefined, 76, 70)
    pipe(port(dp, 'bottom'), port(filter, 'top'), muted, [point(x - 33, 163), point(x, 163)], false)
    metric(dp, 'differential', '过滤压差', x + 37, 124, 90, 17)
    caption(filter.name!, x, 461, 140, 19)
    status(filter, 'blocked', x, 521, '堵塞', '正常')
  }
  for (const [x, name] of [
    [60, '室外新风'],
    [1345, '室内送风']
  ] as const) {
    const arrow = dataNode(d('direction', x, y, name, '', fresh, 92, 58), blower)
    arrow.linkages = [
      { ...makeLink('direction', 'pulse'), path: '$.properties.running', period: 1.45, amount: 78 },
      {
        ...makeLink('direction', 'tint'),
        path: '$.properties.running',
        rows: [{ op: '==', expected: 'true', output: fresh }],
        fallback: '#9aabba'
      }
    ]
    caption(name, x, y + 59, 116, 18, muted)
  }
  caption('新风阀', 209, 123, 144, 19)
  caption('制冷 / 制暖段', 705, 123, 186, 19)
  caption('送风机 · 电气控制箱', 964, 123, 278, 19)
  caption('温湿度探头', 1201, 123, 160, 19)
  const valve = d('waterActuator', 705, 430, '水阀执行器', 'VA-01')
  pipe(port(coil, 'bottom'), port(valve, 'top'), hot, [], false)
  pipe(port(valve, 'out2'), port(coil, 'out2'), cold, [], false)
  const control = { ...newEvent(), action: 'simulate' as const }
  function toggle(owner: SymbolPen, key: string, name: string, x: number) {
    const p = dataNode(d('toggleIcon', x, 521, name, '', green), owner)
    p.linkages = [{ ...makeLink('toggleIcon', 'activeState'), path: '$.properties.' + key }]
    p.reactions = [control]
  }
  caption('风阀开关', 209, 461, 145, 19)
  toggle(damper, 'opened', '新风阀开关', 209)
  metric(valve, 'opening', '水阀开度  {value} {unit}', 705, 521, 185, 19)
  const button = d('roundRect', 705, 583, '调节开度', 'VA-01', '#147e9c', 142, 45)
  button.reactions = [control]
  const action = dataNode(caption('调节开度', 705, 583, 138, 18, '#ffffff'), valve)
  action.reactions = [control]
  caption('风机启停', 884, 461, 138, 19)
  toggle(blower, 'running', '启停状态', 884)
  caption('运行模式', 1044, 461, 140, 19)
  const mode = dataNode(caption('自动', 1044, 521, 118, 20, muted), blower)
  mode.linkages = [{ ...makeLink('label', 'text'), path: '$.properties.mode' }]
  caption('送风温度', 1201, 461, 140, 19)
  metric(probe, 'temperature', '送风温度值', 1201, 521, 147, 23, '#12789d')
  caption('送风湿度', 1350, 461, 140, 19)
  metric(probe, 'humidity', '送风湿度值', 1350, 521, 140, 23, '#12789d')
  separator(701, 657, 1380)
  caption('风机频率', 174, 709, 142, 18, muted)
  metric(blower, 'frequency', '风机频率', 309, 709, 135, 21)
  caption('故障报警', 547, 709, 131, 18, muted)
  status(blower, 'faultAlarm', 683, 709, '故障', '正常')
  caption('压差报警', 903, 709, 138, 18, muted)
  status(blower, 'pressureAlarm', 1034, 709, '报警', '正常')
  const heat = dataNode(caption('制冷', 1250, 709, 161, 19, muted), coil)
  heat.linkages = [
    {
      ...makeLink('label', 'text'),
      path: '$.properties.cooling',
      mode: 'match',
      rows: [{ op: '==', expected: 'true', output: '制冷模式' }],
      fallback: '制暖模式'
    }
  ]
  return build()
}
