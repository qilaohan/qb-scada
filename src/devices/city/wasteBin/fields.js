import { number } from '../../fields.js'

export default {
  process: true,
  properties: { fill: number('填充率', 0, 100, '%', 0) },
  special: { value: 'fill' },
  defaults: ['value']
}
