import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'toggleIcon',
  label: '开关图标',
  category: '基础图形',
  width: 64,
  height: 34,
  unit: '',
  sample: 1,
  aliases: '启停开关 开关状态',
  stage: 'basic',
  draw,
  fields
}
