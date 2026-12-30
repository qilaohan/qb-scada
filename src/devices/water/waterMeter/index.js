import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'waterMeter',
  label: '智能水表',
  category: '给排水系统',
  width: 160,
  height: 126,
  unit: 'm³',
  sample: 1264,
  aliases: '流量计',
  stage: 'iso',
  draw,
  fields
}
