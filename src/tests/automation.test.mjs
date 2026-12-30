import test from 'node:test'
import assert from 'node:assert/strict'
import {
  legacyKinds,
  basicKinds,
  baseTint,
  catalog,
  groups,
  penDefines,
  portStyles,
  fittingPorts,
  supportsFlanges
} from '../devices/symbols.js'
import { components, effects, simulate } from '../devices/components.js'
import {
  makeLink,
  defaultLinks,
  validateEvent,
  validateLink,
  upgrade,
  newEvent,
  parseSample,
  createReader,
  resolveEffect
} from '../automation/automation.ts'
import { readField } from '../data/path.js'

test('全部图元分类唯一，图元和两类管线均能通过统一声明生成模拟帧并解析全部效果', () => {
  assert.deepEqual(
    groups.flatMap(([, keys]) => keys.split(' ')).sort(),
    Object.keys(catalog)
      .filter((k) => !legacyKinds.has(k))
      .sort()
  )
  assert.deepEqual(Object.keys(components).sort(), penDefines.map((d) => d.type).sort())
  for (const [type, d] of Object.entries(components)) {
    const p = { type, id: 'A', name: '北门' }
    const sim = simulate(p, 0)
    assert.equal(sim.name, '北门')
    for (let i = 0; i < 90; i++) {
      const data = simulate(p, i)
      for (const [key, meta] of Object.entries(d.fields)) {
        const value = data.properties[key] ?? data[key]
        assert.equal(typeof value, meta.type, type + ' ' + key)
        if (meta.type === 'number')
          assert.ok((value >= meta.min && value <= meta.max) || value === 0)
        if (meta.type === 'string') assert.ok(meta.values.includes(value))
      }
    }
    for (const key of [...Object.keys(d.special), ...d.common]) {
      assert.ok(effects[key])
      const r = validateLink(type, makeLink(type, key))
      const v = readField(sim, r.path)
      assert.notEqual(v, undefined, type + ' ' + key)
      assert.notEqual(resolveEffect(r, v), null)
    }
  }
})
test('工艺图元的默认联动完整，热量表和温湿度探头允许各读数独立失效', () => {
  for (const type of Object.keys(catalog)) {
    const p = { type, id: 'meter-01', linkages: defaultLinks(type) }
    const state = createReader(upgrade(p), 5000, (v) => v)(simulate(p, 2), 1000)
    assert.equal(state.stale, 0, type)
    assert.ok(
      Object.values(state.state).every((v) => v !== null),
      type
    )
  }
  for (const [sampleType, fields] of Object.entries({
    heatCounter: ['flow', 'heat'],
    ductProbe: ['temperature', 'humidity'],
    pipeMeter: ['flow']
  })) {
    const externalId = 'S-01'
    const sample = simulate({ type: sampleType, externalId }, 2)
    assert.deepEqual(defaultLinks(sampleType), [])
    for (const field of fields) {
      const p = {
        type: 'label',
        sampleType,
        externalId,
        linkages: [
          { ...makeLink('label', 'value'), path: components[sampleType].fields[field].path }
        ]
      }
      const read = createReader(upgrade(p), 1000, (v) => v)
      assert.equal(read(simulate(p, 2), 0).state.value, sample.properties[field])
      assert.equal(read({ properties: {} }, 1001).state.value, null)
    }
  }
})
test('基础图形默认无联动，新设备统一主题，旧图元仅兼容读取', () => {
  for (const [k, v] of Object.entries(catalog)) {
    if (!legacyKinds.has(k)) assert.equal(v[5], baseTint, k)
    if (basicKinds.has(k)) assert.deepEqual(defaultLinks(k), [])
  }
  for (const k of ['heatCounter', 'ductProbe']) validateLink(k, makeLink(k, 'reading2'))
  for (const type of ['direction', 'toggleIcon', 'label']) {
    const p = { type, sampleType: 'supplyBlower', externalId: 'FA-01' }
    assert.equal(simulate(p, 2, { running: false }).properties.running, false)
    assert.equal(simulate(p, 2, { running: true }).properties.running, true)
  }
})

test('模拟新风开关、水阀和泵管联动按设备同步，操作不改变默认模拟数据', () => {
  const sample = (type, settings, second = 4) =>
    simulate({ type, externalId: 'AHU-01' }, second, settings).properties
  for (const type of ['switchTile', 'supplyBlower', 'pointTile', 'ductEntry', 'ductExit']) {
    assert.equal(sample(type, { running: false }).frequency, 0)
    assert.equal(sample(type, { running: true }).running, true)
  }
  for (const type of ['waterActuator', 'pointTile', 'coilSection']) {
    const original = sample(type).opening
    assert.equal(sample(type, { opening: 68 }).opening, 68)
    assert.equal(sample(type).opening, original)
  }
  for (let i = 0; i < 120; i++) {
    assert.equal(sample('refillPump', {}, i).running, sample('line', {}, i).running)
    assert.equal(sample('loopPump', {}, i).frequency > 0, sample('loopPump', {}, i).running)
    assert.equal(sample('heatCounter', {}, i).heat > 0, sample('loopPump', {}, i).running)
    assert.equal(sample('airDP', {}, i).blocked, sample('alarmTile', {}, i).blocked)
  }
  assert.throws(() =>
    validateEvent({
      ...newEvent(),
      when: 'change',
      action: 'simulate',
      path: '$.properties.running'
    })
  )
})

test('智慧城市单独分组，常用设备保留在行业分组，默认联动可随图纸往返', () => {
  const city = [
    'trafficSignal',
    'parkingSign',
    'busStop',
    'cellTower',
    'smartCover',
    'floodGauge',
    'airStation',
    'wasteBin'
  ]
  const categories = {
    智慧城市: city,
    监测与仪表: ['digitalDisplay', 'segmentBar', 'pushButton'],
    供配电系统: ['breaker', 'electricMotor'],
    灯具照明: ['stackLight'],
    楼宇与安防: ['shutter'],
    给排水系统: ['mixerTank']
  }
  for (const [group, types] of Object.entries(categories)) {
    for (const type of types) {
      assert.equal(components[type].category, group)
      assert.equal(supportsFlanges(type), type === 'mixerTank')
      const linkages = defaultLinks(type)
      assert.ok(linkages.length, type)
      const original = upgrade({ type, linkages })
      const restored = upgrade(JSON.parse(JSON.stringify({ type, ...original })))
      assert.deepEqual(restored, original)
      const read = createReader(restored, 1000, (s) => s)
      assert.equal(read(simulate({ type }, 1), 0).stale, 0)
      const expired = read({}, 1001).state
      for (const link of linkages) assert.equal(expired[link.key], null)
    }
  }
})

test('空调内外机、通风和温控组件在图纸往返后响应模拟启停和点位失效', () => {
  const units = [
    'wallAc',
    'floorAc',
    'columnAc',
    'outdoorAc',
    'vrfSystem',
    'vrfOutdoor',
    'vrfIndoor',
    'cassetteAc',
    'ductAc',
    'precisionAc',
    'airCurtain',
    'heatRecovery',
    'thermostat'
  ]
  for (const type of units) {
    assert.equal(components[type].category, '暖通空调')
    assert.equal(supportsFlanges(type), false)
    const p = { type, externalId: 'AC-01', linkages: defaultLinks(type) }
    const setup = upgrade(JSON.parse(JSON.stringify(p)))
    const read = createReader(setup, 1000, (s) => s)
    for (const running of [true, false]) {
      const sample = simulate(p, 0, { running })
      const { state, stale } = read(sample, running ? 0 : 500)
      assert.equal(stale, 0)
      if (['outdoorAc', 'vrfOutdoor', 'vrfSystem'].includes(type)) {
        assert.equal(state.spin, running)
        for (const key of ['speed', 'kw', 'frequency'])
          assert.equal(sample.properties[key] > 0, running)
      }
      if (type === 'thermostat') assert.equal(state.activeState, running)
      else if (!['outdoorAc', 'vrfOutdoor'].includes(type)) assert.equal(state.air, running)
      if ('airflow' in sample.properties) assert.equal(sample.properties.airflow > 0, running)
    }
    const expired = read({}, 1500).state
    for (const link of p.linkages) assert.equal(expired[link.key], null)
  }
})

test('室内机和温控器显示设定温度，精密空调显示回风温度，各点位独立更新', () => {
  for (const type of ['wallAc', 'floorAc', 'columnAc', 'thermostat', 'precisionAc']) {
    const read = createReader({ linkages: defaultLinks(type) }, 1000, (s) => s)
    const sample = { properties: { mode: '制热', temperature: 20.5, setpoint: 24, running: true } }
    const { state } = read(sample, 0)
    assert.equal(state.value, type === 'precisionAc' ? 20.5 : 24)
    assert.equal(state.modeName, '制热')
    const next = read({ properties: { mode: '制冷' } }, 500).state
    assert.equal(next.modeName, '制冷')
    assert.equal(next.value, state.value)
  }
})

test('信号灯切换、空车位、井盖移位和电机启停使用独立设备字段', () => {
  const read = (type, properties) =>
    createReader({ linkages: defaultLinks(type) }, 1000, (s) => s)({ properties }, 0).state
  const colors = new Set()
  for (let i = 0; i < 24; i++) {
    const { properties } = simulate({ type: 'trafficSignal' }, i)
    colors.add(read('trafficSignal', properties).signalColor)
  }
  assert.deepEqual(colors, new Set(['RED', 'YELLOW', 'GREEN']))
  assert.equal(read('stackLight', { signal: 'OFF' }).signalColor, 'OFF')
  assert.equal(read('parkingSign', { free: 0 }).value, 0)
  assert.equal(read('smartCover', { displaced: true }).alertState, true)
  for (const running of [false, true]) {
    const sample = (type) => simulate({ type, externalId: 'M1' }, 4, { running }).properties
    assert.equal(read('pushButton', sample('pushButton')).activeState, running)
    for (const type of ['electricMotor', 'mixerTank']) {
      assert.equal(read(type, sample(type)).spin, running)
      if (!running) assert.equal(sample(type).speed, 0)
    }
  }
})

test('集水井排水、泵组台数、电梯门和新能源模拟量保持一致', () => {
  const phases = new Set()
  const counts = new Set()
  for (let second = 0; second < 90; second++) {
    const props = (type) => simulate({ type, id: 'demo' }, second).properties
    const sump = props('sump'),
      pumps = props('pumpSet'),
      elevator = props('elevator'),
      pv = props('combiner')
    phases.add(sump.running)
    counts.add(pumps.count)
    assert.equal(sump.high, sump.level >= 85)
    assert.equal(pumps.running, pumps.count > 0)
    assert.equal(pumps.frequency > 0, pumps.running)
    assert.equal(elevator.door, !elevator.running)
    assert.equal(pv.kw > 0, pv.generating)
    assert.ok(Math.abs((pv.current * pv.voltage) / 1000 - pv.kw) < 0.05)
  }
  assert.equal(phases.size, 2)
  assert.equal(counts.size, 4)
  assert.throws(() => validateLink('pumpSet', { ...makeLink('pumpSet', 'pumps'), end: 4 }))
})

test('旧图自动迁移主点位、告警、设备独立规则、动效、事件，重复加载不会重复添加', () => {
  const p = {
    type: 'pump',
    binding: 'pumpA',
    motion: 'spin',
    period: 3,
    onDo: 'detail',
    rules: [
      {
        target: 'indicator',
        path: 'online',
        op: '==',
        expected: 'true',
        yes: '#00ff00',
        no: '#d63424'
      }
    ]
  }
  const setup = upgrade(p)
  assert.deepEqual(
    setup.linkages.map((r) => r.key),
    ['value', 'indicator', 'spin']
  )
  assert.deepEqual(upgrade({ ...p, ...setup }), setup)
  assert.equal(setup.reactions[0].when, 'click')
  const read = createReader(setup, 5000, (s) => s)
  assert.deepEqual(read({ pumpA: true, online: false }, 1).state, {
    indicator: '#d63424',
    spin: true,
    value: 1
  })
})
test('多条映射按先后顺序取首项，数值范围可反向和限幅', () => {
  const lamp = makeLink('lamp', 'indicator')
  lamp.rows = [
    { op: '<', expected: '10', output: '#3281f5' },
    { op: '<', expected: '30', output: '#10b981' }
  ]
  assert.equal(resolveEffect(lamp, 0), '#3281f5')
  assert.equal(resolveEffect(lamp, 21), '#10b981')
  assert.equal(resolveEffect(lamp, 40), lamp.fallback)
  const val = { ...makeLink('valve', 'opening'), start: 100, end: 0 }
  assert.equal(resolveEffect(val, 200), 0)
  assert.equal(resolveEffect(val, 0), 100)
  assert.equal(resolveEffect(val, 70), 30)
})
test('事件只触发真实变化，分批超时、条件恢复和断线不重复触发', () => {
  const reactions = ['enter', 'leave', 'change'].map((when) => ({
    ...newEvent(),
    when,
    path: '$.x',
    op: '>',
    expected: '2'
  }))
  const r = createReader({ reactions }, 100, (s) => s)
  const fire = (x, t) => r({ x }, t).fired.map((f) => f.e.when)
  assert.deepEqual(fire(0, 0), [])
  assert.deepEqual(fire(4, 1), ['enter', 'change'])
  assert.deepEqual(fire(4, 9), [])
  assert.deepEqual(fire(2, 15), ['leave', 'change'])
  assert.deepEqual(fire(7, 120), [])
  r(undefined, 135, true)
  assert.deepEqual(fire(0, 140), [])
})
test('拒绝未声明效果、非法动作、越界参数和不合法的手动示例', () => {
  const link = makeLink('barrier', 'gate')
  for (const bad of [{ key: 'script' }, { period: -1 }, { rows: [] }, { path: '$..unsafe' }])
    assert.throws(() => validateLink('barrier', { ...link, ...bad }))
  assert.throws(() => validateLink('meter', link))
  assert.throws(() => upgrade({ type: 'meter', reactions: [{ ...newEvent(), action: 'eval' }] }))
  assert.throws(() => parseSample('true'))
  assert.throws(() => parseSample('{'))
  assert.equal(parseSample('{"n":42}').n, 42)
})

test('独立法兰不再自动套法兰，冷机的不同接口分别继承相连管线样式', () => {
  assert.equal(supportsFlanges('pipeFlange'), false)
  assert.equal(supportsFlanges('chiller'), true)
  const unit = {
    type: 'chiller',
    connectedLines: [
      { anchor: 'top', penId: 'A' },
      { anchor: 'return', penId: 'B' }
    ]
  }
  const lines = new Map([
    ['A', { color: '#2255aa', lineWidth: 5 }],
    ['B', { color: '#ff8844', lineWidth: 9 }]
  ])
  assert.deepEqual(portStyles(unit, lines), [
    { anchor: 'top', color: '#2255aa', lineWidth: 5 },
    { anchor: 'return', color: '#ff8844', lineWidth: 9 }
  ])
  unit.connectedLines = []
  assert.deepEqual(portStyles(unit, lines), [])
})

test('直通和法兰仅有左右管口，弯头连接相邻两边，接头本身不再套设备法兰', () => {
  for (const [type, ports] of Object.entries(fittingPorts)) {
    const [, width, height] = catalog[type]
    assert.equal(supportsFlanges(type), false)
    const [start, end] = ports
    assert.equal(ports.length, 2)
    assert.equal(start.x, 0)
    assert.ok(start.y > 0 && start.y < height)
    if (type === 'pipeElbow') {
      assert.equal(end.id, 'bottom')
      assert.equal(end.y, height)
      assert.ok(end.x > start.x && end.x < width)
    } else {
      assert.equal(end.id, 'right')
      assert.equal(end.x, width)
      assert.equal(end.y, start.y)
    }
  }
})
