import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'parkingSign',
  label: '停车诱导屏',
  category: '智慧城市',
  width: 162,
  height: 152,
  unit: '位',
  sample: 86,
  aliases: '智慧城市 智慧停车 车位余量 停车场 空位',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
