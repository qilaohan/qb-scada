import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'forklift',
  label: '电动叉车',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'kg',
  sample: 845,
  aliases: '叉取 叉举 搬运 物流',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
