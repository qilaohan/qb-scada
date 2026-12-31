import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'beltLine',
  label: '皮带输送机',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'm/min',
  sample: 12,
  aliases: '传送带 输送线 皮带线 流水线',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
