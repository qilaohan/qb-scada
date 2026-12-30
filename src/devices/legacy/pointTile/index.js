import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'pointTile',
  label: '参数读数',
  category: '旧版兼容',
  width: 154,
  height: 86,
  unit: '%',
  sample: 53,
  aliases: '实时数值 水阀开度 送风温湿度',
  stage: 'direct',
  draw,
  fields
}
