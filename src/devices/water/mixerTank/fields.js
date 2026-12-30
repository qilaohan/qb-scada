import { toggle, number } from '../../fields.js'

export default {
  process: true,
  properties: {
    running: toggle('运行', 8),
    speed: number('搅拌转速', 0, 120, 'rpm', 0),
    level: number('液位', 0, 100, '%', 0),
    temperature: number('温度', 18, 28, '℃', 1)
  },
  special: { value: 'level', spin: 'running', speed: 'speed', waterColor: 'level' },
  defaults: ['value', 'spin', 'speed']
}
