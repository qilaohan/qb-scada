import test from 'node:test'
import assert from 'node:assert/strict'
import { componentSpec } from '../studio/componentSpec.js'
import { defaultLinks, createReader } from '../automation/automation.ts'
import { simulate } from '../devices/components.js'

const pump = {
  format: 'scada-component/v1',
  name: '双叶轮泵',
  profile: 'loopPump',
  width: 200,
  height: 140,
  layers: [
    ['box', 5, 5, 90, 90, 'theme'],
    ['rotor', 20, 20, 50, 50, 'steel']
  ]
}

test('组件规范支持全部设备行为，默认联动可以读取模拟数据', () => {
  const groups = {
    rotor: ['loopPump', 'supplyBlower', 'wastePump', 'refillPump'],
    level: ['refillTank', 'sumpPit', 'artesian'],
    valve: ['waterActuator'],
    dial: ['pipePressure'],
    alarm: ['preScreen', 'fineScreen', 'pipeStrainer'],
    switch: ['solenoid', 'outsideDamper'],
    heat: ['plateHX']
  }
  for (const [effect, profiles] of Object.entries(groups)) {
    for (const type of profiles) {
      const component = componentSpec(
        { ...pump, profile: type, layers: [[effect, 10, 10, 80, 80, 'theme']] },
        type
      )
      const pen = { id: 'test', type, component, linkages: defaultLinks(type), reactions: [] }
      assert.ok(pen.linkages.length, type)
      const read = createReader(pen, 15000, (s) => s)
      assert.equal(read(simulate(pen, 0), 1000).stale, 0, type)
    }
  }
})
test('组件拒绝脚本、请求、非法尺寸、错误动态层及设备类型替换', () => {
  assert.deepEqual(componentSpec(pump), pump)
  assert.throws(() => componentSpec(pump, 'pipePressure'))
  for (const change of [
    { name: ' ' },
    { profile: 'constructor' },
    { script: 'alert(1)' },
    { url: 'https://example.com' },
    { width: 481 },
    { height: 1 },
    { layers: [] },
    { layers: Array(65).fill(pump.layers[0]) },
    ...[
      ['rotor', 5, 5, 96, 20, 'theme'],
      ['rotor', 0, 0, NaN, 10, 'theme'],
      ['box', 1, 1, 90, 90, 'theme'],
      ['valve', 1, 1, 90, 90, 'theme'],
      ['rotor', 1, 1, 90, 90, 'dark'],
      ['rotor', 1, 1, 90, 90, 'url()']
    ].map((layer) => ({ layers: [layer] }))
  ])
    assert.throws(() => componentSpec({ ...pump, ...change }))
})
