import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'cabinet',
  label: '配电柜',
  category: '供配电系统',
  width: 128,
  height: 156,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
