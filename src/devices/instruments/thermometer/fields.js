import { number } from '../../fields.js'

export default {
  properties: { temperature: number('温度', 18, 28, '℃', 1) },
  special: { value: 'temperature', waterColor: 'temperature' },
  defaults: ['value']
}
