import { toggle, number } from '../../fields.js'

export default {
  process: true,
  properties: { closed: toggle('合闸', 8), current: number('电流', 1, 32, 'A', 1) },
  special: { activeState: 'closed' },
  defaults: ['activeState']
}
