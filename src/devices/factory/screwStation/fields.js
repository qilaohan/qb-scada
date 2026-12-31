import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    torque: number('锁付扭矩', 1.8, 2.4, 'N·m', 2),
    cycle: number('装配节拍', 3, 6, 's', 1)
  },
  special: { spin: 'running', alertState: 'alarm' },
  defaults: ['spin', 'alertState']
}
