import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'mixerTank',
  label: '搅拌罐',
  category: '给排水系统',
  width: 148,
  height: 166,
  unit: '%',
  sample: 60,
  aliases: '常用组态 搅拌机 反应釜 混合罐 液位',
  stage: 'iso',
  draw,
  fields
}
