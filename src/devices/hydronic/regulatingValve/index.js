import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'regulatingValve',
  label: '电动调节阀',
  category: '给排水工艺',
  width: 129,
  height: 126,
  unit: '%',
  sample: 53,
  aliases: '电动阀 开度',
  stage: 'iso',
  draw,
  fields
}
