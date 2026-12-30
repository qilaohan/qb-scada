import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'elevator',
  label: '电梯',
  category: '楼宇与安防',
  width: 147,
  height: 174,
  unit: '层',
  sample: 8,
  stage: 'iso',
  draw,
  fields
}
