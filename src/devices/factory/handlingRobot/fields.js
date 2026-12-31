import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    load: number('负载率', 22, 86, '%', 0),
    cycle: number('搬运节拍', 4, 9, 's', 1)
  },
  special: { spin: 'running', alertState: 'alarm' },
  defaults: ['spin', 'alertState']
}
