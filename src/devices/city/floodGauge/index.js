import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'floodGauge',
  label: '积水监测站',
  category: '智慧城市',
  width: 148,
  height: 154,
  unit: 'cm',
  sample: 32,
  aliases: '智慧城市 内涝 水位监测 积水深度 防汛',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
