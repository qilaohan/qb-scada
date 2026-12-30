import { number } from '../../fields.js'

export default {
  process: true,
  properties: { load: number('负载率', 0, 100, '%', 0) },
  special: { value: 'load' },
  defaults: ['value']
}
