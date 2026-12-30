import { number, toggle } from '../../fields.js'

export default {
  properties: { ppm: number('二氧化碳浓度', 410, 1450, 'ppm', 0), alarm: toggle('告警', 9) },
  special: { flash: 'alarm' },
  defaults: []
}
