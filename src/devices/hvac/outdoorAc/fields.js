import { toggle, number } from '../../fields.js'

export default {
  process: true,
  properties: {
    running: toggle('运行', 8),
    speed: number('转速', 450, 1450, 'rpm', 0),
    frequency: number('压缩机频率', 20, 100, 'Hz', 1),
    temperature: number('室外温度', 10, 40, '℃', 1),
    kw: number('输入功率', 0.5, 4, 'kW', 1)
  },
  special: { spin: 'running', speed: 'speed' },
  defaults: ['spin', 'speed']
}
