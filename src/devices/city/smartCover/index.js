import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'smartCover',
  label: '智能井盖',
  category: '智慧城市',
  width: 144,
  height: 120,
  unit: '',
  sample: 1,
  aliases: '智慧城市 窨井盖 检查井 市政 井盖移位',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
