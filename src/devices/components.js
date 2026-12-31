import { catalog, basicKinds, legacyKinds } from './symbols.js'
import { devices, deviceMap } from './registry.js'
import { toggle, number } from './fields.js'
const airConditioners = new Set(devices.filter((d) => d.stage === 'hvac').map((d) => d.type))
const pipe = {
  running: toggle('运行', 8),
  opened: toggle('进水电磁阀开启', 12),
  flow: number('流速', 0.3, 2.5, 'm/s', 2),
  reverse: toggle('反向', 10)
}

const lineFields = {
  properties: pipe,
  special: { flow: 'running', speed: 'flow', reverse: 'reverse' },
  defaults: []
}
const specs = Object.fromEntries(devices.map((d) => [d.type, d.fields]))
specs.line = specs.orthogonal = lineFields
export const effects = {
  signalColor: ['灯色（RED / YELLOW / GREEN / OFF）', 'text'],
  transmitting: ['信号发射', 'motion'],
  activeState: ['开关状态', 'switch'],
  alertState: ['报警状态', 'switch'],
  airStream: ['气流方向动画', 'motion'],
  reading2: ['第二读数', 'value'],
  modeName: ['模式文本', 'text'],
  pumps: ['运行台数', 'range', 0, 3],
  wet: ['浸水显示', 'switch'],
  door: ['轿门开合', 'switch'],
  generation: ['发电指示', 'motion'],
  gate: ['闸杆升降', 'switch'],
  gateAngle: ['开启角度', 'range', 0, 90],
  indicator: ['状态灯颜色', 'color'],
  spin: ['叶轮旋转', 'motion'],
  speed: ['转速', 'range', 0.25, 2],
  reverse: ['反向流动', 'switch'],
  flow: ['管线流动', 'motion'],
  pulse: ['呼吸闪烁', 'motion'],
  float: ['上下浮动', 'motion'],
  halo: ['光环提示', 'motion'],
  rotate: ['持续旋转', 'motion'],
  tint: ['主题色', 'color'],
  caption: ['文字颜色', 'color'],
  text: ['文字内容', 'text'],
  visible: ['显示隐藏', 'switch'],
  opacity: ['透明度', 'range', 0, 100],
  angle: ['旋转角度', 'range', 0, 360],
  brightness: ['灯光亮度', 'range', 0, 100],
  power: ['亮灭', 'switch'],
  lightColor: ['灯光颜色', 'color'],
  flash: ['报警灯闪烁', 'motion'],
  air: ['送风', 'motion'],
  opening: ['开度', 'range', 0, 100],
  valve: ['阀门开关', 'switch'],
  compressor: ['压缩机运行', 'motion'],
  spray: ['喷淋', 'motion'],
  heat: ['换热运行', 'motion'],
  value: ['数值显示', 'value'],
  waterColor: ['液体颜色', 'color'],
  wave: ['水面波动', 'motion'],
  charge: ['电量', 'range', 0, 100],
  charging: ['充电', 'motion'],
  pan: ['云台转动', 'range', -60, 60],
  view: ['监控范围', 'switch'],
  unlock: ['解锁', 'switch'],
  scaleColor: ['刻度颜色', 'color']
}
export function effectName(type, key) {
  if (type === 'highBayRack' && key === 'value') return '已用库位'
  if (type === 'stackerCrane' && key === 'value') return '提升高度'
  if (type === 'checkweigher' && key === 'value') return '称重显示'
  if (deviceMap[type]?.category === '智能制造' && key === 'spin') return '设备作业动画'
  if (airConditioners.has(type)) {
    if (key === 'modeName') return '空调模式（制冷 / 制热 / 送风 / 除湿 / 自动）'
    if (key === 'value') return type === 'precisionAc' ? '回风温度' : '设定温度'
    if (key === 'activeState') return '运行状态'
  }
  if (key === 'activeState' && type === 'breaker') return '合闸状态'
  if (key === 'activeState' && type === 'pushButton') return '按钮按下'
  if (key === 'alertState' && type === 'smartCover') return '井盖移位'
  if (key === 'spin' && type === 'electricMotor') return '电机旋转'
  if (key === 'spin' && type === 'mixerTank') return '搅拌桨旋转'
  if (key === 'value' && type === 'pipePressure') return '表针位置'
  if (key === 'value' && type === 'pipeTemperature') return '温度柱'
  if (key === 'value' && type === 'regulatingValve') return '阀门开度'
  if (key === 'value' && type === 'label') return '动态数值'
  if (key === 'activeState' && type === 'coilSection') return '制冷 / 制暖'
  if (key === 'reading2') return type === 'heatCounter' ? '热功率读数' : '湿度读数'
  if (key === 'value' && ['artesian', 'refillTank', 'sumpPit'].includes(type)) return '液位高度'
  if (key === 'value')
    return (
      {
        digitalDisplay: '仪表读数',
        segmentBar: '进度值',
        shutter: '卷帘开度',
        mixerTank: '液位高度',
        parkingSign: '剩余车位',
        busStop: '到站时间',
        floodGauge: '积水深度',
        airStation: 'PM2.5 浓度',
        wasteBin: '填充率',
        tank: '液位高度',
        drain: '液位高度',
        sump: '液位高度',
        levelProbe: '液位高度',
        elevator: '楼层显示',
        thermometer: '温度柱',
        gauge: '仪表指针'
      }[type] || effects.value[0]
    )
  if (key === 'speed' && ['line', 'orthogonal'].includes(type)) return '流速'
  return effects[key][0]
}
export const components = Object.fromEntries(
  Object.entries(specs).map(([type, { properties, special, defaults }]) => {
    const line = ['line', 'orthogonal'].includes(type)
    const [label, width, height, unit, sample, tint] = catalog[type] || [
      '管线',
      0,
      0,
      '',
      1,
      '#48bfe9'
    ]
    const common = (
      line
        ? ['tint', 'opacity', 'visible', 'pulse']
        : [
            'tint',
            'indicator',
            'caption',
            'text',
            'visible',
            'opacity',
            'pulse',
            'halo',
            'float',
            'rotate',
            'angle'
          ]
    ).filter((key) => !Object.hasOwn(special, key))
    return [
      type,
      {
        version: 1,
        type,
        label,
        category: deviceMap[type]?.category || '管线',
        width,
        height,
        unit,
        sample,
        tint,
        fields: Object.fromEntries(
          Object.entries({
            online: toggle('在线', 14),
            fault: number('故障码', 0, 1, '', 0),
            ...properties
          }).map(([key, field]) => [
            key,
            { ...field, path: (['online', 'fault'].includes(key) ? '$.' : '$.properties.') + key }
          ])
        ),
        special,
        defaults,
        common
      }
    ]
  })
)

export function simulate(p, seconds = Date.now() / 1000, settings = {}) {
  if (p.sampleType && basicKinds.has(p.type) && Object.hasOwn(catalog, p.sampleType)) {
    return simulate({ ...p, type: p.sampleType, sampleType: undefined }, seconds, settings)
  }
  const def = components[p.type]
  const id = p.externalId || p.id || p.type
  const offset = Array.from(id).reduce((sum, c) => sum + c.charCodeAt(0), 0) % 23
  const t = seconds + offset
  const props = {}
  for (const [key, f] of Object.entries(def.fields)) {
    if (f.type === 'boolean')
      props[key] =
        key === 'online' ? Math.floor(t / f.period) % 5 !== 4 : Math.floor(t / f.period) % 2 === 0
    else if (f.type === 'string') props[key] = f.values[Math.floor(t / 4) % f.values.length]
    else
      props[key] = Number(
        (f.min + (f.max - f.min) * (0.5 + 0.5 * Math.sin(t / 5 + key.length))).toFixed(f.digits)
      )
  }
  if (p.type === 'highBayRack') {
    props.alarm = props.occupied === 12
  } else if (def.category === '智能制造') {
    // 按设备错开短暂停机，预览开关可单独接管各工位。
    const phase = (seconds + offset * 17) % 120
    props.alarm = settings.running === undefined && phase >= 116
    props.running = settings.running ?? phase < 110
    if (p.type === 'agv') props.charge = 96 - Math.floor(phase / 2)
    if (p.type === 'stackerCrane' && !props.running) props.height = 0.5
    if (!props.running)
      for (const key of ['rpm', 'feed', 'rate', 'current', 'voltage', 'torque', 'force', 'vacuum'])
        if (key in props) props[key] = 0
  }
  if (specs[p.type].process) {
    if (
      airConditioners.has(p.type) ||
      ['pushButton', 'electricMotor', 'mixerTank'].includes(p.type)
    )
      props.running = settings.running ?? props.running
    if ('faultAlarm' in props) {
      props.faultAlarm = t % 120 > 112
      props.pressureAlarm = t % 90 > 82
      props.running = settings.running ?? !props.faultAlarm
      props.opened = settings.opened ?? props.running
      if (settings.running !== undefined) props.faultAlarm = false
      props.mode = Math.floor(t / 40) % 2 ? '手动' : '自动'
    }
    if ('opening' in props && settings.opening !== undefined) props.opening = settings.opening
    if ('blocked' in props)
      props.blocked = props.differential > (p.type === 'pipeStrainer' ? 21 : 200)
    if ('high' in props) props.high = props.level >= 3.6
  }
  if (
    ['loopPump', 'refillPump', 'wastePump', 'plateHX', 'heatCounter'].includes(p.type) ||
    (p.externalId && ['line', 'orthogonal'].includes(p.type))
  ) {
    // 同一回路内的表计、泵和相连管段同时启停，不同回路错峰停机。
    const running = (seconds + offset * 13) % 60 < 52
    if ('running' in props) props.running = running
    if (p.type === 'heatCounter') {
      props.energy = 20 + (Math.floor(t / 60) % 1780)
      if (!running) props.flow = props.secondaryFlow = props.heat = 0
    }
  }
  if (p.type === 'barrier') {
    props.gateOpen = props.open === 'OPEN'
    props.angle = props.gateOpen ? 90 : 0
  }
  if (p.type === 'valve' && !props.opened) props.opening = 0
  if (p.type === 'breaker' && !props.closed) props.current = 0
  if (p.type === 'trafficSignal') {
    const phase = t % 24
    props.signal = phase < 10 ? 'GREEN' : phase < 13 ? 'YELLOW' : 'RED'
  }
  if (p.type === 'busStop') props.eta = 15 - (Math.floor(t / 4) % 16)
  if (p.type === 'wasteBin') props.fill = Math.floor(t * 2) % 101
  if (p.type === 'lamp') props.active = props.status !== 'STOPPED'
  if (p.type === 'sump') {
    const phase = (t % 32) / 32
    props.running = phase >= 0.6
    props.level = Math.round(15 + 77 * (props.running ? (1 - phase) / 0.4 : phase / 0.6))
    props.high = props.level >= 85
  }
  if (p.type === 'pumpSet') {
    props.running = props.count > 0
    props.frequency = Math.round(props.speed / 29)
  }
  if (p.type === 'elevator') {
    const step = Math.floor(t / 5) % 42
    props.floor = 1 + Math.min(step, 42 - step)
    props.door = t % 5 < 2
    props.running = !props.door
  }
  if (p.type === 'waterMeter') props.total = 1264 + (Math.floor(t / 60) % 90000)
  if (p.type === 'levelProbe') props.alarm = props.level > 3.6
  if (p.type === 'co2') props.alarm = props.ppm >= 1000
  if (p.type === 'firePanel') props.points = props.alarm ? Math.max(1, props.points) : 0
  if (p.type === 'powerMeter')
    props.kw = Number(((props.voltage * props.current * 0.9) / 1000).toFixed(2))
  if (p.type === 'combiner') props.current = Number(((props.kw * 1000) / props.voltage).toFixed(1))
  if ('kw' in props && 'charging' in props && 'charge' in props) {
    const phase = t % 28
    props.charge = Math.round(20 + Math.min(phase, 28 - phase) * 5)
  }
  if (props.running === false)
    for (const k of ['speed', 'flow', 'airflow', 'load', 'frequency', 'kw'])
      if (k in props) props[k] = 0
  if (props.power === false || props.generating === false) {
    if ('watts' in props) props.watts = 0
    if ('current' in props) props.current = 0
    if ('kw' in props) props.kw = 0
  }
  if (props.charging === false && 'charging_power' in props) props.charging_power = 0
  const { online, fault, ...properties } = props
  return { id, name: p.name || def.label, online, fault, properties }
}

// 对外只暴露可序列化的组件契约，不包含任何用户图纸、请求地址或凭据。
export function componentManifest() {
  return Object.values(components)
    .filter((def) => !legacyKinds.has(def.type))
    .map((def) => ({
      ...def,
      example: simulate({ type: def.type, id: 'DEMO-01' }, 0),
      effects: [...Object.keys(def.special), ...def.common].map((key) => ({
        key,
        label: effectName(def.type, key),
        kind: effects[key][1],
        path: def.fields[def.special[key] || 'online'].path,
        ...(effects[key][1] === 'range' ? { output: effects[key].slice(2) } : {})
      }))
    }))
}
