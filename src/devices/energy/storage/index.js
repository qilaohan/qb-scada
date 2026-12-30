import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'storage',
  label: '储能集装箱',
  category: '新能源与储能',
  width: 224,
  height: 161,
  unit: '%',
  sample: 72,
  aliases: '电池 储能柜 BESS',
  stage: 'iso',
  draw,
  fields
}
