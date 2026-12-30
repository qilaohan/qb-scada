import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'solar',
  label: '光伏板',
  category: '新能源与储能',
  width: 163,
  height: 114,
  unit: '',
  sample: 1,
  aliases: '太阳能 光伏组件',
  stage: 'iso',
  draw,
  fields
}
