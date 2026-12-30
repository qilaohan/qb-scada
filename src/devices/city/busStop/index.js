import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'busStop',
  label: '电子公交站牌',
  category: '智慧城市',
  width: 172,
  height: 160,
  unit: '分',
  sample: 5,
  aliases: '智慧城市 智慧公交 候车亭 到站时间 电子站牌',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
