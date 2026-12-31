import { number, toggle } from '../../fields.js'

export default {
  properties: {
    alarm: toggle('满库'),
    occupied: number('已用库位', 4, 12, '位', 0),
    temperature: number('库区温度', 18, 26, '℃', 1)
  },
  special: { value: 'occupied', alertState: 'alarm' },
  defaults: ['value', 'alertState']
}
