import { toggle, number } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行', 8),
    speed: number('转速', 450, 1450, 'rpm', 0),
    pressure: number('管网压力', 0.55, 1.1, 'MPa', 2),
    flow: number('流量', 20, 100, 'm³/h', 1),
    alarm: toggle('告警', 9)
  },
  special: { spin: 'running', speed: 'speed', indicator: 'running', flash: 'alarm' },
  defaults: []
}
