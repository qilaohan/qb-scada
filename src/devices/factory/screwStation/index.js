import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'screwStation',
  label: '自动锁螺丝机',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'N·m',
  sample: 2.1,
  aliases: '拧紧 装配 电批 锁付 扭矩',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
