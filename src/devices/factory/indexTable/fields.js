import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    rpm: number('回转速度', 4, 12, 'rpm', 1),
    cycle: number('分度节拍', 2, 5, 's', 1)
  },
  special: { spin: 'running', alertState: 'alarm' },
  defaults: ['spin', 'alertState']
}
