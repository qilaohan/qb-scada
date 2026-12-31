import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'visionStation',
  label: '视觉检测站',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: '%',
  sample: 98.5,
  aliases: 'AOI 相机 质检 机器视觉 外观 光学',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
