import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'wastePump',
  label: '排水泵',
  category: '给排水工艺',
  width: 139,
  height: 131,
  unit: 'Hz',
  sample: 38.2,
  aliases: '污水泵 潜污泵',
  stage: 'iso',
  draw,
  fields
}
