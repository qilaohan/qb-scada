import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'smoke',
  label: '烟感探头',
  category: '消防系统',
  width: 112,
  height: 94,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
