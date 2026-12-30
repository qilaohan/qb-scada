import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'pipeCoupling',
  label: '直通接头',
  category: '给排水工艺',
  width: 60,
  height: 22,
  unit: '',
  sample: 1,
  aliases: '管头 管道接头 直管 直通管 直连接头 直管接头 法兰直通 管件 连接头',
  stage: 'direct',
  draw,
  fields
}
