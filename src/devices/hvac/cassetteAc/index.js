import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'cassetteAc',
  label: '四面天井机',
  category: '暖通空调',
  width: 164,
  height: 153,
  unit: '',
  sample: 1,
  aliases: '天花机 天井式 吸顶空调 卡式空调 嵌入式 四向出风 四面出风天井机 多联机内机',
  stage: 'hvac',
  noPipe: true,
  size: [96, 96, 16, 0],
  draw,
  fields
}
