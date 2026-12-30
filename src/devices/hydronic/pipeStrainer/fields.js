import { number, toggle } from '../../fields.js'

export default {
  process: true,
  properties: { differential: number('过滤压差', 3, 25, 'kPa', 1), blocked: toggle('堵塞', 5) },
  special: { alertState: 'blocked' },
  defaults: ['alertState']
}
