import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'leak',
  label: '漏水探测器',
  category: '环境监测',
  width: 147,
  height: 112,
  unit: '',
  sample: 1,
  aliases: '水浸传感器 漏水报警器',
  stage: 'iso',
  draw,
  fields
}
