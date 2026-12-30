import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'beacon',
  label: '警示灯',
  category: '灯具照明',
  width: 96,
  height: 100,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
