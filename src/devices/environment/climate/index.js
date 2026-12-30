import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'climate',
  label: '温湿度计',
  category: '环境监测',
  width: 135,
  height: 132,
  unit: '℃',
  sample: 24.5,
  aliases: '温度 湿度 温湿度传感器',
  stage: 'iso',
  draw,
  fields
}
