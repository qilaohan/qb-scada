import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'pipeMeter',
  label: '管道水表',
  category: '给排水工艺',
  width: 128,
  height: 117,
  unit: 'm³/h',
  sample: 16.2,
  stage: 'iso',
  draw,
  fields
}
