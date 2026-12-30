import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'pipeElbow',
  label: '90° 弯头',
  category: '给排水工艺',
  width: 48,
  height: 48,
  unit: '',
  sample: 1,
  aliases: '管头 管道接头 直角接头 弯管接头 拐角接头 转角 90度弯头 法兰弯头 管件 连接头',
  stage: 'direct',
  draw,
  fields
}
