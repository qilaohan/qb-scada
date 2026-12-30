import test from 'node:test'
import assert from 'node:assert/strict'
import { compileDrawing } from '../studio/drawingProgram.js'
import { componentSpec, profiles } from '../studio/componentSpec.js'

const base = 'g.component("测试风机","supplyBlower",250,175);g.rotor(20,20,60,60,"theme");'
test('SDK 展开数值循环，组件 JSON 可重验，不保留脚本', () => {
  const component = compileDrawing(
    base +
      'for(let i=0;i<6;i++){const a=i*Math.PI/3;g.bolt(45+36*Math.cos(a),45+36*Math.sin(a),4,4,"#123456");}g.path(1,2,3,4,5,6,"dark");g.curve(2,3,4,5,6,7,2,"steel");'
  )
  assert.equal(component.layers.length, 9)
  assert.deepEqual(component.layers[1], ['bolt', 81, 45, 4, 4, '#123456'])
  assert.deepEqual(componentSpec(JSON.parse(JSON.stringify(component))), component)
  assert.throws(() => componentSpec(component, 'loopPump'))
  assert.throws(() => componentSpec({ ...component, script: 'x' }))
})
test('越界、未知指令、宿主调用、非法属性和过量运算均被拒绝', () => {
  for (const body of [
    'g.box(99,0,4,1,"theme")',
    'g.abc(1,2,3,4,"light")',
    'g.level(1,2,3,4,"light")',
    'g.path(0,1,2,3,4,"theme")',
    'g.curve(0,1,2,3,4,5,99,"dark")',
    'g.box(1,2,3,4,"url(foo)")',
    'fetch("foo")',
    'g.constructor("x")',
    'g["box"](1,2,3,4,"dark")',
    'while(true){}',
    'for(let i=0;i<100000;i++){}',
    'for(let i=0;i<120;i++){g.bolt(1,2,3,4,"steel")}',
    'const x=1/0',
    'const y=globalThis',
    'const z=Math.random()',
    'g.bolt(1,2,3,4,window.name)'
  ])
    assert.throws(() => compileDrawing(base + body), body)
})
test('v2 全部设备使用已有联动', () => {
  for (const [profile, kind] of Object.entries(profiles)) {
    const c = compileDrawing(base.replace('supplyBlower', profile).replace('rotor', kind))
    assert.equal(c.profile, profile)
  }
})
