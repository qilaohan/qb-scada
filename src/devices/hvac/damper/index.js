import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'damper',
  label: '风阀',
  category: '暖通空调',
  width: 140,
  height: 120,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
