import { number, toggle } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行反馈', 40),
    alarm: toggle('设备报警'),
    weight: number('箱重', 8.3, 8.7, 'kg', 2),
    rate: number('检重速度', 6, 12, '箱/min', 0)
  },
  special: { spin: 'running', alertState: 'alarm', value: 'weight' },
  defaults: ['spin', 'alertState', 'value']
}
