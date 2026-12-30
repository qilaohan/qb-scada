import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'columnAc',
  label: '圆柱柜机',
  category: '暖通空调',
  width: 108,
  height: 192,
  unit: '℃',
  sample: 26,
  aliases: '圆柱空调 圆形柜机 立式空调 圆柜 塔式空调 室内机',
  stage: 'hvac',
  noPipe: true,
  size: [44, 44, 136, 0],
  draw,
  fields
}
