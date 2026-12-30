import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'airCooler',
  label: '风冷机组',
  category: '冷源系统',
  width: 206,
  height: 147,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
