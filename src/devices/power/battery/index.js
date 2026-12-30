import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'battery',
  label: '蓄电池',
  category: '供配电系统',
  width: 130,
  height: 102,
  unit: '%',
  sample: 85,
  stage: 'iso',
  draw,
  fields
}
