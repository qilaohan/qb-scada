import { number, toggle } from '../../fields.js'

export default {
  properties: { airflow: number('风量', 800, 2500, 'm³/h', 0), running: toggle('运行', 8) },
  special: { air: 'running' },
  defaults: []
}
