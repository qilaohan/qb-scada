import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'ductExit',
  label: '送风出口',
  category: '旧版兼容',
  width: 106,
  height: 164,
  unit: '',
  sample: 1,
  aliases: '出风口 旧风',
  stage: 'direct',
  draw,
  fields
}
