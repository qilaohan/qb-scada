import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'trafficSignal',
  label: '交通信号灯',
  category: '智慧城市',
  width: 108,
  height: 158,
  unit: '',
  sample: 1,
  aliases: '智慧城市 红绿灯 交通灯 路口 信号机',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
