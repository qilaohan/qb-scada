import { toggle, number } from '../../fields.js'

export default {
  process: true,
  properties: { displaced: toggle('井盖移位', 9), level: number('液位', 0, 4, 'm', 2) },
  special: { alertState: 'displaced' },
  defaults: ['alertState']
}
