import { number, toggle, choices } from '../../fields.js'

export default {
  process: true,
  properties: {
    temperature: number('送风温度', 16, 26, '℃', 1),
    humidity: number('送风相对湿度', 40, 75, '%', 0),
    opening: number('水阀开度', 0, 100, '%', 0),
    cooling: toggle('制冷模式', 30),
    differential: number('过滤压差', 35, 260, 'Pa', 0),
    blocked: toggle('堵塞报警', 5),
    running: toggle('风机运行', 28),
    opened: toggle('风阀开启', 28),
    frequency: number('变频频率', 27, 50, 'Hz', 1),
    mode: choices('运行模式', '自动', '手动'),
    faultAlarm: toggle('风机故障', 5),
    pressureAlarm: toggle('压差报警', 5)
  },
  special: { value: 'opening' },
  defaults: ['value']
}
