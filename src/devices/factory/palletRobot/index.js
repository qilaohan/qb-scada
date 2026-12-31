import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'palletRobot',
  label: '码垛机器人',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: '箱/min',
  sample: 10,
  aliases: '堆垛 真空吸盘 机械臂 拆垛',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
