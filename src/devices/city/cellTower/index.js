import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'cellTower',
  label: '5G 基站',
  category: '智慧城市',
  width: 136,
  height: 170,
  unit: '',
  sample: 1,
  aliases: '智慧城市 通信铁塔 通讯基站 信号塔 天线',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
