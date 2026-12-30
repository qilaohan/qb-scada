import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'thermostat',
  label: '空调温控器',
  category: '暖通空调',
  width: 124,
  height: 138,
  unit: '℃',
  sample: 26,
  aliases: '温控面板 线控器 温度控制器 空调面板 温控开关',
  stage: 'hvac',
  noPipe: true,
  size: [80, 10, 80, 0],
  draw,
  fields
}
