import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'generator',
  label: '发电机组',
  category: '供配电系统',
  width: 196,
  height: 145,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
