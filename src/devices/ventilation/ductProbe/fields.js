import { number } from '../../fields.js'

export default {
  process: true,
  properties: {
    temperature: number('送风温度', 16, 26, '℃', 1),
    humidity: number('送风相对湿度', 40, 75, '%', 0)
  },
  special: {},
  defaults: []
}
