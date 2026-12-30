import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'chiller',
  label: '冷水机组',
  category: '冷源系统',
  width: 246,
  height: 178,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
