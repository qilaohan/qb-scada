import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'warnIcon',
  label: '告警图标',
  category: '基础图形',
  width: 38,
  height: 34,
  unit: '',
  sample: 1,
  stage: 'basic',
  draw,
  fields
}
