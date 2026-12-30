import { toggle, number } from '../../fields.js'

export default {
  properties: { alarm: toggle('告警', 9), points: number('报警点数', 0, 6, '个', 0) },
  special: { flash: 'alarm', indicator: 'online' },
  defaults: []
}
