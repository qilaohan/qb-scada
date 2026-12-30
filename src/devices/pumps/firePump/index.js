import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'firePump',
  label: '消防泵',
  category: '水泵与泵组',
  width: 182,
  height: 139,
  unit: '',
  sample: 1,
  aliases: '消防水泵 喷淋泵',
  stage: 'iso',
  draw,
  fields
}
