import { toggle, number, choices } from '../../fields.js'

export default {
  process: true,
  properties: {
    running: toggle('运行', 8),
    speed: number('转速', 450, 1450, 'rpm', 0),
    frequency: number('压缩机频率', 20, 100, 'Hz', 1),
    temperature: number('室外温度', 10, 40, '℃', 1),
    kw: number('输入功率', 2, 36, 'kW', 1),
    load: number('机组负荷率', 0, 100, '%', 0),
    mode: choices('空调模式', '制冷', '制热', '送风', '除湿', '自动')
  },
  special: { spin: 'running', speed: 'speed', air: 'running', modeName: 'mode' },
  defaults: ['spin', 'speed', 'air', 'modeName']
}
