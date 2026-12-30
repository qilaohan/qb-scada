import { number } from '../../fields.js'

export default {
  properties: { pressure: number('压力', 0.22, 0.55, 'MPa', 2) },
  special: { value: 'pressure', scaleColor: 'pressure' },
  defaults: ['value']
}
