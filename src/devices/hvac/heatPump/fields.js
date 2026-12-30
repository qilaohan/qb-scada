import { toggle, number } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行', 8),
    speed: number('转速', 450, 1450, 'rpm', 0),
    airflow: number('风量', 800, 2500, 'm³/h', 0),
    supply: number('出水温度', 38, 55, '℃', 1),
    load: number('负载', 0, 100, '%', 0)
  },
  special: { spin: 'running', speed: 'speed', indicator: 'running', compressor: 'running' },
  defaults: []
}
