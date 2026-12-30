import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'carport',
  label: '光伏车棚',
  category: '新能源与储能',
  width: 210,
  height: 169,
  unit: '',
  sample: 1,
  aliases: '充电站',
  stage: 'iso',
  draw,
  fields
}
