import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'stackLight',
  label: '三色灯塔',
  category: '灯具照明',
  width: 104,
  height: 152,
  unit: '',
  sample: 1,
  aliases: '常用组态 三色报警灯 信号柱 指示灯 警示灯',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
