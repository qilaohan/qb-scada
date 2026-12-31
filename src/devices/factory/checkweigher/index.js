import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'checkweigher',
  label: '在线检重秤',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'kg',
  sample: 8.5,
  aliases: '称重 复检 动态秤 分选',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
