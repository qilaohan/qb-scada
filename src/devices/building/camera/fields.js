import { number, toggle } from '../../fields.js'

export default {
  properties: { pan: number('水平角', -45, 45, '°', 0), monitor: toggle('监控', 10) },
  special: { pan: 'pan', view: 'monitor' },
  defaults: []
}
