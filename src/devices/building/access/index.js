import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'access',
  label: '门禁读卡器',
  category: '楼宇与安防',
  width: 94,
  height: 118,
  unit: '',
  sample: 1,
  stage: 'iso',
  draw,
  fields
}
