import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'pushButton',
  label: '自锁按钮',
  category: '监测与仪表',
  width: 100,
  height: 116,
  unit: '',
  sample: 1,
  aliases: '常用组态 启停按钮 按键 开关 控制按钮',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
