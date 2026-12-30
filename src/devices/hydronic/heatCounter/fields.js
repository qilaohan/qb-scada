import { number } from '../../fields.js'

export default {
  process: true,
  properties: {
    flow: number('流量', 20, 100, 'm³/h', 1),
    secondaryFlow: number('二次侧流量', 30, 125, 'm³/h', 1),
    heat: number('瞬时热功率', 80, 850, 'kW', 0),
    energy: number('累计热量', 20, 1800, 'GJ', 1)
  },
  special: {},
  defaults: []
}
