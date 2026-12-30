import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'outsideDamper',
  label: '新风阀',
  category: '新风机组',
  width: 160,
  height: 230,
  unit: '',
  sample: 1,
  aliases: '风门 风阀',
  stage: 'duct',
  draw,
  fields
}
