import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    rate: number('封箱速度', 8, 15, '箱/min', 0),
    tape: number('胶带余量', 12, 98, '%', 0)
  },
  special: { spin: 'running', alertState: 'alarm' },
  defaults: ['spin', 'alertState']
}
