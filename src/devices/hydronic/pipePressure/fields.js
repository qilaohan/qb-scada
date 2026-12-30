import { number } from '../../fields.js'

export default {
  process: true,
  properties: {
    pressure: number('压力', 0.22, 0.55, 'MPa', 2),
    returnPressure: number('回水压力', 0.15, 0.27, 'MPa', 2),
    supplyPressure: number('供水压力', 0.35, 0.52, 'MPa', 2)
  },
  special: { value: 'pressure' },
  defaults: ['value']
}
