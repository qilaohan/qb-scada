import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'shutter',
  label: '电动卷帘门',
  category: '楼宇与安防',
  width: 170,
  height: 156,
  unit: '%',
  sample: 48,
  aliases: '常用组态 卷闸门 车库门 电动门 卷帘开度',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
