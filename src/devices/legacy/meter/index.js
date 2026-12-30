import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'meter',
  label: '数值表',
  category: '旧版兼容',
  width: 186,
  height: 76,
  unit: 'm³/h',
  sample: 83.5,
  stage: 'direct',
  draw,
  fields
}
