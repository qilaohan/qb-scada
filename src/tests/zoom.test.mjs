import assert from 'node:assert/strict'
import test from 'node:test'
import { stepZoom } from '../editor/zoom.ts'

test('适应画布后按方向对齐整档，跨越 100% 时可精确复位', () => {
  assert.equal(stepZoom(0.9723, 1), 100)
  assert.equal(stepZoom(1.039, -1), 100)
  assert.equal(stepZoom(1.039, 1), 110)
  assert.equal(stepZoom(0.9723, -1), 90)
  for (let pct = 10; pct <= 500; pct += 10) {
    assert.equal(stepZoom(pct / 100, 1), Math.min(500, pct + 10))
    assert.equal(stepZoom(pct / 100, -1), Math.max(10, pct - 10))
  }
})
