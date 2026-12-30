import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'modeTile',
  label: '运行模式',
  category: '旧版兼容',
  width: 142,
  height: 86,
  unit: '',
  sample: 1,
  aliases: '手动 自动',
  stage: 'direct',
  draw,
  fields
}
