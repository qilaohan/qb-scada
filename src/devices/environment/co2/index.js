import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'co2',
  label: 'CO₂探测器',
  category: '环境监测',
  width: 135,
  height: 132,
  unit: 'ppm',
  sample: 640,
  aliases: '二氧化碳 传感器',
  stage: 'iso',
  draw,
  fields
}
