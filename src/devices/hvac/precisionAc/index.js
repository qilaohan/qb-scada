import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'precisionAc',
  label: '精密空调',
  category: '暖通空调',
  width: 148,
  height: 182,
  unit: '℃',
  sample: 22,
  aliases: '机房空调 恒温恒湿空调 数据中心 列间空调 CRAC',
  stage: 'hvac',
  noPipe: true,
  size: [72, 44, 113, 0],
  draw,
  fields
}
