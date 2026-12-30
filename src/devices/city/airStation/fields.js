import { number } from '../../fields.js'

export default {
  process: true,
  properties: {
    pm25: number('PM2.5', 0, 180, 'μg/m³', 0),
    temperature: number('温度', 18, 28, '℃', 1),
    humidity: number('送风相对湿度', 40, 75, '%', 0)
  },
  special: { value: 'pm25' },
  defaults: ['value']
}
