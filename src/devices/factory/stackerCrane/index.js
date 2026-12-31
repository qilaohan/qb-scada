import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'stackerCrane',
  label: '巷道堆垛机',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'm',
  sample: 4.8,
  aliases: '立库 提升机 堆垛 自动仓储',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
