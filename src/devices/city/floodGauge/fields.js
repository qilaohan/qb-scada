import { number } from '../../fields.js'

export default {
  process: true,
  properties: { depth: number('积水深度', 0, 100, 'cm', 0) },
  special: { value: 'depth', waterColor: 'depth' },
  defaults: ['value']
}
