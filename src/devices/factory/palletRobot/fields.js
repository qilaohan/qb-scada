import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    rate: number('码垛速度', 6, 14, '箱/min', 0),
    vacuum: number('吸附真空度', 52, 78, 'kPa', 1)
  },
  special: { spin: 'running', alertState: 'alarm' },
  defaults: ['spin', 'alertState']
}
