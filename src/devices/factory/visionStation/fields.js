import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    yieldRate: number('检测合格率', 97, 100, '%', 1),
    cycle: number('检测节拍', 1, 4, 's', 1)
  },
  special: { spin: 'running', alertState: 'alarm' },
  defaults: ['spin', 'alertState']
}
