import { number } from '../../fields.js'

export default {
  process: true,
  properties: { flow: number('瞬时流量', 2, 25, 'm³/h', 1) },
  special: {},
  defaults: []
}
