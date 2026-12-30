import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'lamp',
  label: '状态灯',
  category: '旧版兼容',
  width: 142,
  height: 44,
  unit: '',
  sample: 1,
  stage: 'direct',
  draw,
  fields
}
