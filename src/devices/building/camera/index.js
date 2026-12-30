import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'camera',
  label: '监控摄像机',
  category: '楼宇与安防',
  width: 137,
  height: 117,
  unit: '',
  sample: 1,
  aliases: '智慧城市 视频监控 摄像头',
  stage: 'iso',
  draw,
  fields
}
