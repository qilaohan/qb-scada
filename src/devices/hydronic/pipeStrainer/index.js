import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'pipeStrainer',
  label: 'Y型过滤器',
  category: '给排水工艺',
  width: 134,
  height: 120,
  unit: 'kPa',
  sample: 12.5,
  aliases: '过滤器差压 压差',
  stage: 'iso',
  draw,
  fields
}
