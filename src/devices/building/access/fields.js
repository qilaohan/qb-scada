import { toggle } from '../../fields.js'

export default {
  properties: { unlocked: toggle('解锁', 5), alarm: toggle('告警', 9) },
  special: { unlock: 'unlocked', indicator: 'online' },
  defaults: []
}
