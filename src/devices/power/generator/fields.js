import { toggle, number } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行', 8),
    kw: number('输出功率', 40, 200, 'kW', 1),
    fuel: number('油量', 0, 100, '%', 0),
    speed: number('转速', 1480, 1520, 'rpm', 0)
  },
  special: { spin: 'running', speed: 'speed', indicator: 'running' },
  defaults: []
}
