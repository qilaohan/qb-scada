import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'vrfIndoor',
  label: '多联机内机',
  category: '暖通空调',
  width: 186,
  height: 149,
  unit: '',
  sample: 1,
  aliases: '中央空调 多联机室内机 单面出风 嵌入式 卡式空调 VRF VRV',
  stage: 'hvac',
  noPipe: true,
  size: [108, 48, 26, 20],
  draw,
  fields
}
