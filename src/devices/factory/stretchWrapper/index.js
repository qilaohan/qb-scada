import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'stretchWrapper',
  label: '托盘缠绕机',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'rpm',
  sample: 10,
  aliases: '包装 裹膜 薄膜 打包 缠膜',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
