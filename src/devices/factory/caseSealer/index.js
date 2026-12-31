import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'caseSealer',
  label: '自动封箱机',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: '箱/min',
  sample: 12,
  aliases: '包装 封箱 胶带 纸箱',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
