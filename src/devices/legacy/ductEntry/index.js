import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'ductEntry',
  label: '新风入口',
  category: '旧版兼容',
  width: 106,
  height: 164,
  unit: '',
  sample: 1,
  aliases: '新风段 气流箭头',
  stage: 'direct',
  draw,
  fields
}
