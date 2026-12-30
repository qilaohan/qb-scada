import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'street',
  label: '路灯',
  category: '灯具照明',
  width: 122,
  height: 164,
  unit: '',
  sample: 1,
  aliases: '智慧城市 智慧路灯',
  stage: 'iso',
  draw,
  fields
}
