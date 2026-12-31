import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'servoPress',
  label: '伺服压力机',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'kN',
  sample: 315,
  aliases: '冲压机 折弯 成形 压装 冲床',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
