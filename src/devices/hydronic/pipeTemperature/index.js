import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'pipeTemperature',
  label: '水温表',
  category: '给排水工艺',
  width: 109,
  height: 124,
  unit: '℃',
  sample: 52.6,
  aliases: '温度表 供水温度 回水温度',
  stage: 'iso',
  draw,
  fields
}
