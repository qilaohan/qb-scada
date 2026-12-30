import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'firePanel',
  label: '消防主机',
  category: '消防系统',
  width: 155,
  height: 155,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
