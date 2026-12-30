import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'gauge',
  label: '仪表盘',
  category: '监测与仪表',
  width: 150,
  height: 128,
  unit: '%',
  sample: 68,
  stage: 'direct',
  draw,
  fields
}
