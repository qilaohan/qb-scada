import { number, toggle } from '../../fields.js'

export default {
  properties: {
    total: number('累计用水量', 1264, 100000, 'm³', 2),
    flow: number('流量', 20, 100, 'm³/h', 1),
    running: toggle('运行', 8)
  },
  special: { indicator: 'running' },
  defaults: []
}
