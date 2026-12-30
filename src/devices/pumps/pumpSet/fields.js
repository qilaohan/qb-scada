import { toggle, number } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行', 8),
    speed: number('转速', 450, 1450, 'rpm', 0),
    pressure: number('压力', 0.22, 0.55, 'MPa', 2),
    flow: number('流量', 20, 100, 'm³/h', 1),
    count: number('运行台数', 0, 3, '台', 0),
    frequency: number('输出频率', 0, 50, 'Hz', 1)
  },
  special: { spin: 'running', speed: 'speed', indicator: 'running', pumps: 'count' },
  defaults: []
}
