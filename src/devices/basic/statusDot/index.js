import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'statusDot',
  label: '状态点',
  category: '基础图形',
  width: 30,
  height: 30,
  unit: '',
  sample: 1,
  aliases: '状态灯 在线 告警 指示灯',
  stage: 'basic',
  draw,
  fields
}
