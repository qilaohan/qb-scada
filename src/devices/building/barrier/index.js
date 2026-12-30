import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'barrier',
  label: '道闸',
  category: '楼宇与安防',
  width: 166,
  height: 186,
  unit: '',
  sample: 1,
  aliases: '智慧城市 智慧停车 停车场 闸杆',
  stage: 'iso',
  draw,
  fields
}
