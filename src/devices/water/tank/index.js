import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'tank',
  label: '储水罐',
  category: '给排水系统',
  width: 148,
  height: 174,
  unit: '%',
  sample: 65,
  aliases: '水箱',
  stage: 'iso',
  draw,
  fields
}
