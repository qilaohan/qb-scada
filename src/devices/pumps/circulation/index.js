import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'circulation',
  label: '循环水泵',
  category: '水泵与泵组',
  width: 152,
  height: 130,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
