import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'drain',
  label: '集水池',
  category: '给排水系统',
  width: 186,
  height: 133,
  unit: '%',
  sample: 55,
  aliases: '蓄水池',
  stage: 'iso',
  draw,
  fields
}
