import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'pipeFlange',
  label: '管道法兰',
  category: '给排水工艺',
  width: 44,
  height: 26,
  unit: '',
  sample: 1,
  aliases: '管头 管道接头 法兰接头 管接头 管件 连接头 法兰圈',
  stage: 'direct',
  draw,
  fields
}
