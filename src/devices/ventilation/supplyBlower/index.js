import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'supplyBlower',
  label: '送风机',
  category: '新风机组',
  width: 314,
  height: 230,
  unit: 'Hz',
  sample: 42,
  aliases: '离心风机 风机 电气控制箱',
  stage: 'duct',
  draw,
  fields
}
