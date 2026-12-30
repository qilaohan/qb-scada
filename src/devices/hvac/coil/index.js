import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'coil',
  label: '风机盘管',
  category: '暖通空调',
  width: 156,
  height: 110,
  unit: '',
  sample: 1,
  aliases: '风盘 FCU',
  stage: 'iso',
  draw,
  fields
}
