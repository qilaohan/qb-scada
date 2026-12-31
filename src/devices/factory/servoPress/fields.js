import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    force: number('压制力', 180, 450, 'kN', 0),
    rate: number('冲次', 12, 28, '次/min', 0)
  },
  special: { spin: 'running', alertState: 'alarm' },
  defaults: ['spin', 'alertState']
}
