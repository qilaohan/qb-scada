import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'electricMotor',
  label: '电动机',
  category: '供配电系统',
  width: 168,
  height: 138,
  unit: '',
  sample: 1,
  aliases: '常用组态 马达 电机 旋转',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
