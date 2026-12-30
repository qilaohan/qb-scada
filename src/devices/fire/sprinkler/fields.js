import { number, toggle } from '../../fields.js'

export default {
  properties: { pressure: number('压力', 0.22, 0.55, 'MPa', 2), spray: toggle('喷水', 5) },
  special: { spray: 'spray' },
  defaults: []
}
