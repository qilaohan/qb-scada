import assert from 'node:assert/strict'
import test from 'node:test'
import { alarmed, behavior, crossing, shouldMove } from '../automation/behavior.ts'
import { catalog, groups, legacyKinds, penDefines } from '../devices/symbols.js'

test('分类和注册表一一对应，所有设备都定义了尺寸和颜色', () => {
  const types = groups.flatMap(([, keys]) => keys.split(' '))
  assert.deepEqual(
    types.sort(),
    Object.keys(catalog)
      .filter((k) => !legacyKinds.has(k))
      .sort()
  )
  for (const [type, [name, w, h, , value, color]] of Object.entries(catalog)) {
    assert.ok(name && w > 0 && h > 0 && Number.isFinite(value))
    assert.match(color, /^#[0-9a-f]{6}$/i)
    assert.equal(penDefines.filter((d) => d.type === type).length, 1)
  }
})

test('首次到达和断线不触发越限事件，阈值含边界，持续越限不重复触发', () => {
  const rule = behavior({ alarmEnabled: true, high: 12, low: 4 }, 'meter')
  assert.equal(alarmed(rule, null), false)
  assert.equal(crossing(rule, null, 3), undefined)
  assert.equal(crossing(rule, 5, 4), 'alarm')
  assert.equal(crossing(rule, 6, 12), 'alarm')
  assert.equal(crossing(rule, 12, 13), undefined)
  assert.equal(crossing(rule, 12, null), undefined)
  assert.equal(crossing(rule, 4, 7), 'recover')
  assert.equal(crossing({ ...rule, alarmEnabled: false }, 6, 12), undefined)
})

test('动效只应用到合适的设备，区分有效零值与离线状态', () => {
  const spin = behavior({ motion: 'spin' }, 'pump')
  assert.equal(shouldMove(spin, 1), true)
  assert.equal(shouldMove(spin, 0), false)
  assert.equal(shouldMove(spin, null), false)
  assert.equal(behavior(spin, 'meter').motion, 'none')
  const flow = behavior({ motion: 'flow', motionWhen: 'always' }, 'line')
  assert.equal(shouldMove(flow, 0), true)
  assert.equal(shouldMove(flow, null), false)
  const alarm = behavior({ motion: 'halo', motionWhen: 'alarm', alarmEnabled: true }, 'tank')
  assert.equal(shouldMove(alarm, 100), true)
  assert.equal(shouldMove(alarm, 99), false)
})

test('拒绝无效范围，忽略未知动作及原型字段', () => {
  for (const data of [{ min: 100 }, { high: 0 }, { factor: NaN }, { period: 0 }, { digits: 9 }]) {
    assert.throws(() => behavior(data, 'meter'))
  }
  const safe = behavior({ onDo: 'script', motion: 'constructor', script: 'bad' }, 'tank')
  assert.equal(safe.onDo, 'none')
  assert.equal(safe.motion, 'none')
  assert.equal(Object.hasOwn(safe, 'script'), false)
})
