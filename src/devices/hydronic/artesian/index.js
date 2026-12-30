import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'artesian',
  label: '自流井',
  category: '给排水工艺',
  width: 116,
  height: 142,
  unit: 'm',
  sample: 3.1,
  aliases: '水井',
  stage: 'iso',
  draw,
  fields
}
