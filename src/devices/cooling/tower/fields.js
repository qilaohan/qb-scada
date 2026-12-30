import { toggle, number } from '../../fields.js'

export default {
  properties: {
    running: toggle('运行', 8),
    speed: number('转速', 450, 1450, 'rpm', 0),
    airflow: number('风量', 800, 2500, 'm³/h', 0),
    spray: toggle('喷淋', 5),
    waterTemp: number('水温', 25, 36, '℃', 1)
  },
  special: { spin: 'running', speed: 'speed', spray: 'spray' },
  defaults: []
}
