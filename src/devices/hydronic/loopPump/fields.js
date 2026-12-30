import { toggle, number } from '../../fields.js'

export default {
  process: true,
  properties: {
    running: toggle('运行反馈', 28),
    frequency: number('变频频率', 27, 50, 'Hz', 1),
    flow: number('流量', 20, 100, 'm³/h', 1)
  },
  special: { spin: 'running', speed: 'frequency' },
  defaults: ['spin', 'speed']
}
