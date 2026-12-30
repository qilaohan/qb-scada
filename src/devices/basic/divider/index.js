import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'divider',
  label: '直线',
  category: '基础图形',
  width: 180,
  height: 6,
  unit: '',
  sample: 1,
  aliases: '分隔线 横线 竖线',
  stage: 'basic',
  draw,
  fields
}
