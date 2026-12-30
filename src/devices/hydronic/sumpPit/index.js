import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'sumpPit',
  label: '集水坑',
  category: '给排水工艺',
  width: 194,
  height: 142,
  unit: 'm',
  sample: 1.2,
  aliases: '集水井 集水池 液位',
  stage: 'iso',
  draw,
  fields
}
