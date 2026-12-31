import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    rpm: number('主轴转速', 4200, 8600, 'rpm', 0),
    feed: number('进给速度', 360, 940, 'mm/min', 0)
  },
  special: { spin: 'running', alertState: 'alarm' },
  defaults: ['spin', 'alertState']
}
