import { toggle, number } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行', 8),
    pressure: number('压力', 0.22, 0.55, 'MPa', 2),
    temperature: number('出水温度', 55, 85, '℃', 1)
  },
  special: { heat: 'running', indicator: 'running' },
  defaults: []
}
