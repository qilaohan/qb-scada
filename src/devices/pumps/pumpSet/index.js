import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'pumpSet',
  label: '变频泵组',
  category: '水泵与泵组',
  width: 212,
  height: 165,
  unit: '',
  sample: 1,
  aliases: '变频供水设备',
  stage: 'iso',
  draw,
  fields
}
