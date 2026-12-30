import { number, toggle } from '../../fields.js'

export default {
  properties: {
    pressure: number('压力', 0.22, 0.55, 'MPa', 2),
    flow: number('流量', 20, 100, 'm³/h', 1),
    running: toggle('运行', 8)
  },
  special: { indicator: 'running' },
  defaults: []
}
