import assert from 'node:assert/strict'
import test from 'node:test'
import { createReader, defaultLinks, upgrade } from '../automation/automation.ts'
import { simulate } from '../devices/components.js'
import { groups, supportsFlanges } from '../devices/symbols.js'

const types = groups.find(([name]) => name === '智能制造')[1].split(' ')
function feedback(type, seconds, settings) {
  const p = { type, externalId: 'WC-02', linkages: defaultLinks(type) }
  const data = simulate(p, seconds, settings)
  const read = createReader(upgrade(p), 1000, (s) => s)
  return { ...data.properties, state: read(data, 0).state }
}

test('智能制造工位启停、报警与共用设备 ID 的标签和开关保持同步', () => {
  for (const type of types) {
    assert.equal(supportsFlanges(type), false)
    if (type === 'highBayRack') continue
    const alarm = Array.from({ length: 120 }, (_, s) => feedback(type, s)).find((f) => f.alarm)
    assert.equal(alarm.state.spin, false, type)
    assert.equal(alarm.state.alertState, true, type)
    for (const running of [false, true]) {
      const f = feedback(type, 20, { running })
      assert.equal(f.state.spin, running, type)
      assert.equal(f.state.alertState, false, type)
      for (const basic of ['direction', 'label', 'toggleIcon']) {
        const related = simulate({ type: basic, externalId: 'WC-02', sampleType: type }, 20, {
          running
        })
        assert.equal(related.properties.running, running, type)
      }
      if (!running)
        for (const key of ['speed', 'rpm', 'kw', 'current', 'rate', 'force', 'feed'])
          if (key in f) assert.equal(f[key], 0, type)
    }
  }
})

test('库位、电量和提升高度与数值读数使用相同的物理量', () => {
  const counts = new Set()
  for (let i = 0; i < 120; i++) {
    const rack = feedback('highBayRack', i)
    assert.equal(rack.state.value, rack.occupied)
    assert.equal(rack.state.alertState, rack.occupied === 12)
    counts.add(rack.occupied)
    const agv = feedback('agv', i)
    assert.ok(Math.abs(agv.state.charge - agv.charge) < 1e-9)
    const crane = feedback('stackerCrane', i)
    assert.equal(crane.state.value, crane.height)
  }
  assert.ok(counts.has(12) && counts.size > 1)
})
