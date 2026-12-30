import { number, toggle, choices } from '../../fields.js'

export default {
  process: true,
  properties: {
    differential: number('过滤压差', 35, 260, 'Pa', 0),
    blocked: toggle('堵塞报警', 5),
    running: toggle('风机运行', 28),
    opened: toggle('风阀开启', 28),
    frequency: number('变频频率', 27, 50, 'Hz', 1),
    mode: choices('运行模式', '自动', '手动'),
    faultAlarm: toggle('风机故障', 5),
    pressureAlarm: toggle('压差报警', 5),
    alarm: toggle('告警', 9)
  },
  special: { alertState: 'alarm' },
  defaults: ['alertState']
}
