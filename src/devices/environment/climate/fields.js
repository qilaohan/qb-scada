import { number } from '../../fields.js'

export default {
  properties: {
    temperature: number('温度', 18, 28, '℃', 1),
    humidity: number('相对湿度', 35, 75, '%', 0)
  },
  special: { indicator: 'online' },
  defaults: []
}
