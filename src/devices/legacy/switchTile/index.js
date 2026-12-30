import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'switchTile',
  label: '启停开关',
  category: '旧版兼容',
  width: 142,
  height: 86,
  unit: '',
  sample: 1,
  aliases: '开关状态 运行状态',
  stage: 'direct',
  draw,
  fields
}
