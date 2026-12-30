import { number, toggle } from '../../fields.js'

export default {
  properties: { differential: number('压差', 5, 45, 'kPa', 1), blocked: toggle('堵塞', 5) },
  special: { indicator: 'blocked' },
  defaults: []
}
