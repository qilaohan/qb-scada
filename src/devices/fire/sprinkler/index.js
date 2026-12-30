import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'sprinkler',
  label: '喷淋头',
  category: '消防系统',
  width: 112,
  height: 115,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
