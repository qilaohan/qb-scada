import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'wasteBin',
  label: '智能垃圾桶',
  category: '智慧城市',
  width: 136,
  height: 148,
  unit: '%',
  sample: 72,
  aliases: '智慧城市 智慧环卫 垃圾箱 满溢 垃圾分类',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
