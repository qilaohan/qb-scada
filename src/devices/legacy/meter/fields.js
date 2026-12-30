import { number } from '../../fields.js'

export default {
  properties: {
    flow: number('流量', 20, 100, 'm³/h', 1),
    pressure: number('压力', 0.22, 0.55, 'MPa', 2)
  },
  special: { value: 'flow' },
  defaults: ['value']
}
