import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'vrfSystem',
  label: '多联机',
  category: '暖通空调',
  width: 224,
  height: 178,
  unit: '',
  sample: 1,
  aliases: '中央空调 变频多联机 多联式空调 一拖多 VRF VRV',
  stage: 'hvac',
  noPipe: true,
  size: [228, 42, 116, 0],
  draw,
  fields
}
