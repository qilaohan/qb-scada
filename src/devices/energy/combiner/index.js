import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'combiner',
  label: '光伏汇流箱',
  category: '新能源与储能',
  width: 144,
  height: 132,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
