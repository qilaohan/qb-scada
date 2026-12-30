import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'heatPump',
  label: '空气源热泵',
  category: '暖通空调',
  width: 188,
  height: 158,
  unit: '',
  sample: 1,
  aliases: '空气能',
  stage: 'iso',
  draw,
  fields
}
