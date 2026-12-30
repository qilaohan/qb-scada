import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'segmentBar',
  label: '分段进度条',
  category: '监测与仪表',
  width: 190,
  height: 78,
  unit: '%',
  sample: 68,
  aliases: '常用组态 条形图 百分比 进度条 棒图 负载',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
