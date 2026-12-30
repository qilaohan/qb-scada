import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'direction',
  label: '方向箭头',
  category: '基础图形',
  width: 120,
  height: 58,
  unit: '',
  sample: 1,
  aliases: '进风 出风 新风入口 送风出口 气流 箭头',
  stage: 'basic',
  draw,
  fields
}
