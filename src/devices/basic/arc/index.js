import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'arc',
  label: '半圆',
  category: '基础图形',
  width: 110,
  height: 55,
  unit: '',
  sample: 1,
  stage: 'basic',
  draw,
  fields
}
