import { toggle, number } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行', 8),
    speed: number('转速', 450, 1450, 'rpm', 0),
    airflow: number('风量', 800, 2500, 'm³/h', 0),
    temperature: number('温度', 18, 28, '℃', 1)
  },
  special: { spin: 'running', speed: 'speed' },
  defaults: []
}
