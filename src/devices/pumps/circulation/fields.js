import { toggle, number } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行', 8),
    speed: number('转速', 450, 1450, 'rpm', 0),
    pressure: number('压力', 0.22, 0.55, 'MPa', 2),
    flow: number('流量', 20, 100, 'm³/h', 1),
    temperature: number('水温', 7, 32, '℃', 1)
  },
  special: { spin: 'running', speed: 'speed', indicator: 'running' },
  defaults: []
}
