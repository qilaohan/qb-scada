import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    height: number('提升高度', 0.5, 9, 'm', 1),
    speed: number('行走速度', 1, 3, 'm/s', 1)
  },
  special: { spin: 'running', alertState: 'alarm', value: 'height' },
  defaults: ['spin', 'alertState', 'value']
}
