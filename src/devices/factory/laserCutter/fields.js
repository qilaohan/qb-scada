import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    kw: number('激光功率', 1.6, 4.5, 'kW', 1),
    speed: number('切割速度', 2, 8, 'm/min', 1)
  },
  special: { spin: 'running', alertState: 'alarm' },
  defaults: ['spin', 'alertState']
}
