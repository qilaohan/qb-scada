import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'powerMeter',
  label: '智能电表',
  category: '供配电系统',
  width: 122,
  height: 140,
  unit: 'kW',
  sample: 3.6,
  aliases: '电能表',
  stage: 'iso',
  draw,
  fields
}
