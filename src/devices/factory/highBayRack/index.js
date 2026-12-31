import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'highBayRack',
  label: '立体货架',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: '位',
  sample: 8,
  aliases: '仓库 库位 立库 棚架 托盘 仓储',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
