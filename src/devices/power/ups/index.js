import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'ups',
  label: 'UPS 电源',
  category: '供配电系统',
  width: 125,
  height: 145,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
