import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'laserCutter',
  label: '激光切割机',
  category: '智能制造',
  width: 220,
  height: 190,
  unit: 'kW',
  sample: 3,
  aliases: '下料 钣金 光纤激光 龙门',
  stage: 'direct',
  noPipe: true,
  draw,
  fields
}
