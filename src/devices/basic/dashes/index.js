import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'dashes',
  label: '虚线',
  category: '基础图形',
  width: 180,
  height: 6,
  unit: '',
  sample: 1,
  stage: 'basic',
  draw,
  fields
}
