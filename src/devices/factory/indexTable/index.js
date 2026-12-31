import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'indexTable',
  label: '旋转分度台',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'rpm',
  sample: 8,
  aliases: '转盘 转台 回转工作台 工装 夹具',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
