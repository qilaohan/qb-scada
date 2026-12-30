import { toggle, number, choices } from '../../fields.js'

export default {
  process: true,
  properties: {
    running: toggle('运行', 8),
    speed: number('转速', 450, 1450, 'rpm', 0),
    airflow: number('风量', 800, 2500, 'm³/h', 0),
    fanSpeed: choices('风速档位', '自动', '低风', '中风', '高风')
  },
  special: { air: 'running' },
  defaults: ['air']
}
