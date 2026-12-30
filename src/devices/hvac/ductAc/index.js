import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'ductAc',
  label: '风管机',
  category: '暖通空调',
  width: 188,
  height: 144,
  unit: '',
  sample: 1,
  aliases: '风管式空调 中央空调 吊顶暗藏式 风管内机 多联机内机',
  stage: 'hvac',
  noPipe: true,
  size: [112, 66, 32, 18],
  draw,
  fields
}
