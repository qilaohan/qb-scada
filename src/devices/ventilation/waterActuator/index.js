import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'waterActuator',
  label: '水阀执行器',
  category: '新风机组',
  width: 120,
  height: 105,
  unit: '%',
  sample: 53,
  aliases: '水阀 电动阀 调节阀',
  stage: 'iso',
  draw,
  fields
}
