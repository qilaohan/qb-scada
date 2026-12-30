import { number } from '../../fields.js'

export default {
  process: true,
  properties: { strength: number('信号强度', -110, -60, 'dBm', 0) },
  special: { transmitting: 'online' },
  defaults: ['transmitting']
}
