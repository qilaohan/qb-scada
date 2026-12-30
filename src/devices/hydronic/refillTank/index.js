import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'refillTank',
  label: '补水箱',
  category: '给排水工艺',
  width: 178,
  height: 142,
  unit: 'm',
  sample: 1.8,
  aliases: '水箱液位',
  stage: 'iso',
  draw,
  fields
}
