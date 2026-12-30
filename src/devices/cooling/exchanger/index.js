import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'exchanger',
  label: '板式换热器',
  category: '冷源系统',
  width: 158,
  height: 142,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
