import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'zoneTitle',
  label: '分区标题',
  category: '旧版兼容',
  width: 340,
  height: 36,
  unit: '',
  sample: 1,
  aliases: '系统标题',
  stage: 'direct',
  draw,
  fields
}
