import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    charge: number('剩余电量', 0, 100, '%', 0),
    speed: number('行驶速度', 0.4, 1.6, 'm/s', 1)
  },
  special: { spin: 'running', alertState: 'alarm', charge: 'charge' },
  defaults: ['spin', 'alertState', 'charge']
}
