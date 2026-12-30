import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'pipePressure',
  label: '水压表',
  category: '给排水工艺',
  width: 109,
  height: 124,
  unit: 'MPa',
  sample: 0.42,
  aliases: '压力表 供水压力 回水压力',
  stage: 'iso',
  draw,
  fields
}
