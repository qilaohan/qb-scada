import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'outdoorAc',
  label: '分体外机',
  category: '暖通空调',
  width: 160,
  height: 146,
  unit: '',
  sample: 1,
  aliases: '空调外机 室外机 分体式空调 一拖一 冷凝机',
  stage: 'hvac',
  noPipe: true,
  size: [94, 38, 65, 0],
  draw,
  fields
}
