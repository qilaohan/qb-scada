import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'pump',
  label: '离心泵',
  category: '水泵与泵组',
  width: 145,
  height: 114,
  unit: '',
  sample: 1,
  aliases: '冷冻泵 冷却泵',
  stage: 'iso',
  draw,
  fields
}
