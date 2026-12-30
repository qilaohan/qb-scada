import { number } from '../../fields.js'

export default {
  process: true,
  properties: { frequency: number('变频频率', 27, 50, 'Hz', 1) },
  special: { value: 'frequency' },
  defaults: ['value']
}
