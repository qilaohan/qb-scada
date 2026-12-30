import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'preScreen',
  label: '初效滤网',
  category: '新风机组',
  width: 158,
  height: 230,
  unit: 'Pa',
  sample: 65,
  aliases: '初效过滤器 初效过滤网',
  stage: 'duct',
  draw,
  fields
}
