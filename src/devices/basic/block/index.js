import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'block',
  label: '矩形',
  category: '基础图形',
  width: 140,
  height: 90,
  unit: '',
  sample: 1,
  stage: 'basic',
  draw,
  fields
}
