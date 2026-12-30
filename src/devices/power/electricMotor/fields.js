import { toggle, number } from '../../fields.js'

export default {
  process: true,
  properties: {
    running: toggle('运行', 8),
    speed: number('转速', 450, 1450, 'rpm', 0),
    temperature: number('温度', 18, 28, '℃', 1)
  },
  special: { spin: 'running', speed: 'speed' },
  defaults: ['spin', 'speed']
}
