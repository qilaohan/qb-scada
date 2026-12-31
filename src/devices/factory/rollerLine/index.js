import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'rollerLine',
  label: '动力滚筒线',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'm/min',
  sample: 16,
  aliases: '辊筒 输送线 传送带 辊道',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
