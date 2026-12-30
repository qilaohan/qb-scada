import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'loopPump',
  label: '循环泵',
  category: '给排水工艺',
  width: 158,
  height: 137,
  unit: 'Hz',
  sample: 42.5,
  aliases: '循环水泵 变频泵',
  stage: 'iso',
  draw,
  fields
}
