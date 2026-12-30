import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'wallAc',
  label: '空调挂机',
  category: '暖通空调',
  width: 188,
  height: 144,
  unit: '℃',
  sample: 26,
  aliases: '挂式空调 壁挂式空调 壁挂机 挂机空调 分体空调 室内机',
  stage: 'hvac',
  noPipe: true,
  size: [128, 24, 38, 20],
  draw,
  fields
}
