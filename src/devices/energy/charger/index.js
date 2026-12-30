import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'charger',
  label: '充电桩',
  category: '新能源与储能',
  width: 108,
  height: 145,
  unit: '',
  sample: 1,
  aliases: '智慧城市 新能源汽车 充电站',
  stage: 'iso',
  draw,
  fields
}
