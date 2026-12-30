import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'ahu',
  label: '组合空调',
  category: '暖通空调',
  width: 210,
  height: 150,
  unit: '',
  sample: 1,
  aliases: '组合式空调机组 空气处理机组 AHU',
  stage: 'iso',
  draw,
  fields
}
