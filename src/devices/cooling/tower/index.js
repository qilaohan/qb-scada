import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'tower',
  label: '冷却塔',
  category: '冷源系统',
  width: 174,
  height: 176,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
