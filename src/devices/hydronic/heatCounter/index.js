import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'heatCounter',
  label: '热量表',
  category: '给排水工艺',
  width: 139,
  height: 122,
  unit: 'm³/h',
  sample: 36.2,
  aliases: '热流量计 瞬时热量 瞬时流量',
  stage: 'iso',
  draw,
  fields
}
