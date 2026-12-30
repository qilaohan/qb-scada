import { toggle, number } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行', 8),
    oilTemp: number('油温', 38, 75, '℃', 1),
    load: number('负载', 0, 100, '%', 0)
  },
  special: { indicator: 'running' },
  defaults: []
}
