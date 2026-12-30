import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'valve',
  label: '电动阀',
  category: '冷源系统',
  width: 105,
  height: 94,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
