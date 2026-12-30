import { toggle, number, choices } from '../../fields.js'

export default {
  process: true,
  properties: {
    running: toggle('风机运行', 28),
    opened: toggle('风阀开启', 28),
    frequency: number('变频频率', 27, 50, 'Hz', 1),
    mode: choices('运行模式', '自动', '手动'),
    faultAlarm: toggle('风机故障', 5),
    pressureAlarm: toggle('压差报警', 5)
  },
  special: { spin: 'running', speed: 'frequency' },
  defaults: ['spin', 'speed']
}
