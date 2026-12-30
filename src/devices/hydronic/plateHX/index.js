import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'plateHX',
  label: '板换机组',
  category: '给排水工艺',
  width: 175,
  height: 196,
  unit: '',
  sample: 1,
  aliases: '板式换热器 四口换热器',
  stage: 'iso',
  draw,
  fields
}
