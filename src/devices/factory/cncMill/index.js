import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'cncMill',
  label: '数控加工中心',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'rpm',
  sample: 6400,
  aliases: 'CNC 铣床 机床 主轴 切削',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
