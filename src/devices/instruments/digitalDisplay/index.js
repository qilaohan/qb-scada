import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'digitalDisplay',
  label: '数显仪表',
  category: '监测与仪表',
  width: 166,
  height: 96,
  unit: 'Hz',
  sample: 46.8,
  aliases: '常用组态 数字显示 数码管 数字表 频率 读数 LED',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
