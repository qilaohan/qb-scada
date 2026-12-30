import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'airCurtain',
  label: '风幕机',
  category: '暖通空调',
  width: 184,
  height: 145,
  unit: '',
  sample: 1,
  aliases: '空气幕 风帘机 空气门',
  stage: 'hvac',
  noPipe: true,
  size: [128, 26, 31, 32],
  draw,
  fields
}
