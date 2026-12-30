import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'airStation',
  label: '空气监测站',
  category: '智慧城市',
  width: 150,
  height: 166,
  unit: 'μg/m³',
  sample: 36,
  aliases: '智慧城市 空气质量 环境监测 扬尘 PM2.5 气象站',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
