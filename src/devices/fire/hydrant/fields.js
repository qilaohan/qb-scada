import { number, toggle } from '../../fields.js'

export default {
  properties: { pressure: number('压力', 0.22, 0.55, 'MPa', 2), alarm: toggle('告警', 9) },
  special: { indicator: 'alarm' },
  defaults: []
}
