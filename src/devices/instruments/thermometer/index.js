import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'thermometer',
  label: '温度计',
  category: '监测与仪表',
  width: 122,
  height: 116,
  unit: '℃',
  sample: 23,
  stage: 'direct',
  draw,
  fields
}
