import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'coilSection',
  label: '冷热盘管',
  category: '新风机组',
  width: 194,
  height: 230,
  unit: '',
  sample: 1,
  aliases: '制冷 制暖 加热段 表冷器',
  stage: 'duct',
  draw,
  fields
}
