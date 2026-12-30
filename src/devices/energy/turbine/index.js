import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'turbine',
  label: '风力发电机',
  category: '新能源与储能',
  width: 166,
  height: 202,
  unit: '',
  sample: 1,
  aliases: '风电 风机',
  stage: 'iso',
  draw,
  fields
}
