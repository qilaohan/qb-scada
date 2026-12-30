import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'alarmTile',
  label: '报警状态',
  category: '旧版兼容',
  width: 142,
  height: 86,
  unit: '',
  sample: 0,
  aliases: '堵塞报警 故障报警 压差报警',
  stage: 'direct',
  draw,
  fields
}
