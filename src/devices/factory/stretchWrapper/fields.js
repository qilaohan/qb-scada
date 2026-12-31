import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    rpm: number('转盘转速', 6, 14, 'rpm', 1),
    tension: number('薄膜张力', 18, 32, 'N', 1)
  },
  special: { spin: 'running', alertState: 'alarm' },
  defaults: ['spin', 'alertState']
}
