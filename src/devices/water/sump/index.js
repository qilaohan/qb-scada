import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'sump',
  label: '集水井',
  category: '给排水系统',
  width: 180,
  height: 172,
  unit: '%',
  sample: 58,
  aliases: '污水井 集水坑 排水井',
  stage: 'iso',
  draw,
  fields
}
