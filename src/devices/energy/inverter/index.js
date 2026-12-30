import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'inverter',
  label: '光伏逆变器',
  category: '新能源与储能',
  width: 143,
  height: 145,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
