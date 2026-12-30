import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'fineScreen',
  label: '中效滤网',
  category: '新风机组',
  width: 158,
  height: 230,
  unit: 'Pa',
  sample: 142,
  aliases: '中效过滤器 中效过滤网',
  stage: 'duct',
  draw,
  fields
}
