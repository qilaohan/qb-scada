import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'freshAir',
  label: '新风机组',
  category: '暖通空调',
  width: 200,
  height: 143,
  unit: '',
  sample: 1,
  aliases: '新风空调机组 新风处理机组 PAU FAHU',
  stage: 'iso',
  draw,
  fields
}
