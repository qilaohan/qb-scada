import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'handlingRobot',
  label: '六轴搬运机器人',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: '%',
  sample: 54,
  aliases: '机械臂 夹爪 上下料 关节机器人',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
