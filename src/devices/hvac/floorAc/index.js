import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'floorAc',
  label: '空调柜机',
  category: '暖通空调',
  width: 116,
  height: 192,
  unit: '℃',
  sample: 26,
  aliases: '立式空调 柜式空调 柜机空调 落地式 方柜 分体空调 室内机',
  stage: 'hvac',
  noPipe: true,
  size: [50, 36, 128, 0],
  draw,
  fields
}
