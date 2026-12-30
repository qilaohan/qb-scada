import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'transformer',
  label: '变压器',
  category: '供配电系统',
  width: 164,
  height: 140,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
