import { number } from '../../fields.js'

export default {
  properties: {
    level: number('液位', 0, 100, '%', 0),
    temperature: number('温度', 18, 28, '℃', 1)
  },
  special: { value: 'level', waterColor: 'level' },
  defaults: ['value']
}
