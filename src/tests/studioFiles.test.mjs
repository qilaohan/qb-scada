import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { readStudioFiles } from '../studio/files.ts'
import { compileDrawing } from '../studio/drawingProgram.js'
import { makeLink, validateLink } from '../automation/automation.ts'

const prompt = await readFile(
  new URL('../../skills/scada-component/scripts.md', import.meta.url),
  'utf8'
)
const files = JSON.parse(prompt.trim().split('\n').at(-1))
const literal = (source) => JSON.parse(source.replace(/^export default /, ''))

test('三文件示例可以直接注册、展开循环并生成有效属性联动', () => {
  const { index, draw, fields } = readStudioFiles(files)
  const { tint, ...meta } = literal(index)
  const spec = compileDrawing(draw, meta)
  assert.equal(spec.profile, 'loopPump')
  assert.equal(spec.layers.filter((row) => row[0] === 'box' && row.at(-1) === 'dark').length, 7)
  assert.equal(spec.layers.at(-1)[0], 'rotor')
  for (const [key, config] of Object.entries(literal(fields))) {
    const link = validateLink(spec.profile, { ...makeLink(spec.profile, key), ...config })
    assert.equal(link.path, config.path)
  }
  assert.throws(() => compileDrawing('g.component("重复","loopPump",100,100);' + draw, meta))
  assert.throws(() => compileDrawing(draw, { ...meta, profile: 'refillTank' }))
})

test('源码包严格限制文件名、数量、长度和类型', () => {
  assert.deepEqual(readStudioFiles(files), files)
  for (const input of [
    null,
    [],
    {},
    { ...files, extra: '' },
    { ...files, index: {} },
    { ...files, fields: ' ' },
    { ...files, draw: 'a'.repeat(16001) },
    { index: files.index, draw: files.draw, field: files.fields }
  ]) {
    assert.throws(() => readStudioFiles(input))
  }
})
