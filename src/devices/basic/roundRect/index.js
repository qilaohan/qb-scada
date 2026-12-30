import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'roundRect',
  label: '圆角矩形',
  category: '基础图形',
  width: 162,
  height: 64,
  unit: '',
  sample: 1,
  aliases: '圆角矩形 背景 按钮',
  stage: 'basic',
  draw,
  fields
}
