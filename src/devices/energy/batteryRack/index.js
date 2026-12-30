import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'batteryRack',
  label: '储能电池簇',
  category: '新能源与储能',
  width: 138,
  height: 170,
  unit: '%',
  sample: 75,
  aliases: '电池架 BMS',
  stage: 'iso',
  draw,
  fields
}
