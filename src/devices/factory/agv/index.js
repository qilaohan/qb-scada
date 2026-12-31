import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'agv',
  label: '潜伏式 AGV',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: '%',
  sample: 67,
  aliases: '无人搬运车 AMR 自动导引车 小车 物流',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
