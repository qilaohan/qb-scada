import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'weldingRobot',
  label: '弧焊机器人',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'A',
  sample: 173,
  aliases: '机械臂 焊接 焊枪 电弧',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
