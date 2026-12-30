import { toggle, number } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行', 8),
    supply: number('供水温度', 6, 9, '℃', 1),
    returnTemp: number('回水温度', 11, 15, '℃', 1),
    load: number('负荷', 0, 100, '%', 0)
  },
  special: { compressor: 'running', indicator: 'running' },
  defaults: []
}
