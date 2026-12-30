import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'ductProbe',
  label: '温湿度探头',
  category: '新风机组',
  width: 150,
  height: 230,
  unit: '℃',
  sample: 21.6,
  aliases: '温湿度传感器 送风温度 送风湿度',
  stage: 'duct',
  draw,
  fields
}
