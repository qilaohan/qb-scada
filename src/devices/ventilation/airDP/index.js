import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'airDP',
  label: '压差开关',
  category: '新风机组',
  width: 109,
  height: 100,
  unit: 'Pa',
  sample: 65,
  aliases: '差压传感器 压差报警',
  stage: 'iso',
  draw,
  fields
}
