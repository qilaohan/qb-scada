import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'vrfOutdoor',
  label: '多联机外机',
  category: '暖通空调',
  width: 170,
  height: 178,
  unit: '',
  sample: 1,
  aliases: '中央空调 多联机室外机 多联机主机 模块机 顶出风 VRF VRV',
  stage: 'hvac',
  noPipe: true,
  size: [96, 46, 98, 0],
  draw,
  fields
}
