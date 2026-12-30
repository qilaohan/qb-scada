import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'label',
  label: '文本',
  category: '基础图形',
  width: 340,
  height: 44,
  unit: '',
  sample: 0,
  aliases: '文本框 动态文本 数值 数据 读数 参数 标题 文字',
  stage: 'direct',
  draw,
  fields
}
