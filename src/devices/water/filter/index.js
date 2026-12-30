import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'filter',
  label: '过滤器',
  category: '给排水系统',
  width: 130,
  height: 146,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
