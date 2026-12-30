import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'submersible',
  label: '潜污泵',
  category: '水泵与泵组',
  width: 138,
  height: 151,
  unit: '',
  sample: 1,
  aliases: '潜水泵 排污泵 污水泵 排水泵',
  stage: 'iso',
  draw,
  fields
}
