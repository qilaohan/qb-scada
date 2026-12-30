import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import test from 'node:test'
import { deviceMap } from '../devices/registry.js'
import { draw } from '../devices/symbols.js'
import { simulate } from '../devices/components.js'
import { createReader, defaultLinks } from '../automation/automation.ts'

test('每个内置图元独占一个三文件目录，目录、类型、注册键及源码一致', async () => {
  const root = new URL('../devices/', import.meta.url)
  const registered = new Set()
  for (const category of await readdir(root, { withFileTypes: true })) {
    if (!category.isDirectory()) continue
    const dir = new URL(category.name + '/', root)
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const type = entry.name
      const folder = new URL(type + '/', dir)
      assert.ok(!registered.has(type), type)
      const device = deviceMap[type]
      assert.ok(device, type)
      assert.equal(device.type, type)
      for (const key of ['index', 'draw', 'fields']) {
        const file = await import(new URL(key + '.js', folder))
        assert.equal(file.default, key === 'index' ? device : device[key], type + ' / ' + key)
      }
      registered.add(type)
    }
  }
  assert.deepEqual(registered, new Set(Object.keys(deviceMap)))
})

test('所有图元用同一绘图入口支持平面、立体、模拟数据及失效状态', () => {
  for (const [type, def] of Object.entries(deviceMap)) {
    const { label: name, width, height, sample, unit } = def
    const p = { type, x: 0, y: 0, name, width, height, sample, unit, linkages: defaultLinks(type) }
    const read = createReader(p, 1000, (s) => s)
    for (const data of [simulate(p, 0), {}]) {
      const { state } = read(data, 0, true)
      for (const flat of [false, true]) {
        let depth = 0,
          paints = 0
        const canvas = new Proxy(
          { globalAlpha: 1 },
          {
            get(target, key) {
              if (Object.hasOwn(target, key)) return target[key]
              return (...args) => {
                for (const a of args)
                  if (typeof a === 'number') assert.ok(Number.isFinite(a), type + ' / ' + key)
                if (key === 'save') depth++
                if (key === 'restore') assert.ok(--depth >= 0, type)
                if (['fill', 'stroke', 'fillText'].includes(key)) paints++
                if (key === 'createLinearGradient') return { addColorStop() {} }
              }
            }
          }
        )
        draw(canvas, { ...p, flat, deviceState: state, live: state.value })
        assert.equal(depth, 0, type)
        assert.ok(paints > 0, type)
      }
    }
  }
})
