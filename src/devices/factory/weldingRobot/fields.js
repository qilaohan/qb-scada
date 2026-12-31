import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    current: number('焊接电流', 135, 210, 'A', 0),
    voltage: number('电弧电压', 18, 27, 'V', 1)
  },
  special: { spin: 'running', alertState: 'alarm' },
  defaults: ['spin', 'alertState']
}
