import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'levelProbe',
  label: '液位计',
  category: '给排水系统',
  width: 116,
  height: 156,
  unit: 'm',
  sample: 2.1,
  aliases: '水位计 液位传感器',
  stage: 'iso',
  draw,
  fields
}
