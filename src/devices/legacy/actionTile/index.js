import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'actionTile',
  label: '操作按钮',
  category: '旧版兼容',
  width: 142,
  height: 42,
  unit: '',
  sample: 1,
  aliases: '调节开度 按钮',
  stage: 'direct',
  draw,
  fields
}
