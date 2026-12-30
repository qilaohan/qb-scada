import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'heatRecovery',
  label: '全热交换器',
  category: '暖通空调',
  width: 194,
  height: 148,
  unit: '',
  sample: 1,
  aliases: '热回收新风机 全热交换机 新风换气机 ERV HRV',
  stage: 'hvac',
  noPipe: true,
  size: [144, 62, 38, 0],
  draw,
  fields
}
