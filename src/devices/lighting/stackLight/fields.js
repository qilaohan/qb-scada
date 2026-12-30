import { choices } from '../../fields.js'

export default {
  process: true,
  properties: { signal: choices('灯色', 'GREEN', 'YELLOW', 'RED', 'OFF') },
  special: { signalColor: 'signal' },
  defaults: ['signalColor']
}
