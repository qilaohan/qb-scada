import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'refillPump',
  label: '补水泵',
  category: '给排水工艺',
  width: 148,
  height: 132,
  unit: 'Hz',
  sample: 36.2,
  aliases: '水泵',
  stage: 'iso',
  draw,
  fields
}
