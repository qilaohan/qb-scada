import { toggle, number } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行', 8),
    speed: number('叶轮转速', 6, 18, 'rpm', 1),
    wind: number('风速', 3, 12, 'm/s', 1),
    kw: number('发电功率', 50, 2000, 'kW', 0)
  },
  special: { spin: 'running', speed: 'speed', indicator: 'running' },
  defaults: []
}
