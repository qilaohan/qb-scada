import { toggle, number } from '../../fields.js'

export default {
  properties: { alarm: toggle('告警', 9), smoke: number('烟雾浓度', 0, 5, '%/m', 2) },
  special: { flash: 'alarm' },
  defaults: []
}
