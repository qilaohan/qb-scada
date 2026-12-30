import { number, toggle } from '../../fields.js'

export default {
  properties: {
    level: number('液位', 0, 100, '%', 0),
    running: toggle('排水泵运行', 5),
    high: toggle('高水位告警', 5)
  },
  special: {
    value: 'level',
    waterColor: 'level',
    wave: 'running',
    indicator: 'running',
    flash: 'high'
  },
  defaults: ['value']
}
