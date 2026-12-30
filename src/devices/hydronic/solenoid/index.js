import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'solenoid',
  label: '电磁阀',
  category: '给排水工艺',
  width: 126,
  height: 117,
  unit: '',
  sample: 1,
  aliases: '进水阀',
  stage: 'iso',
  draw,
  fields
}
