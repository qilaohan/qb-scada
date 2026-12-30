import { toggle, number } from '../../fields.js'

export default {
  process: true,
  properties: {
    running: toggle('运行', 8),
    speed: number('转速', 450, 1450, 'rpm', 0),
    airflow: number('风量', 800, 2500, 'm³/h', 0),
    supplyTemp: number('送风温度', 16, 26, '℃', 1),
    returnTemp: number('回风温度', 18, 32, '℃', 1),
    efficiency: number('换热效率', 0, 100, '%', 0)
  },
  special: { air: 'running' },
  defaults: ['air']
}
