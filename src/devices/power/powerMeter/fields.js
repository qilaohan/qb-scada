import { toggle, number } from '../../fields.js'

export default {
  properties: {
    power: toggle('供电', 15),
    voltage: number('电压', 215, 235, 'V', 1),
    current: number('电流', 1, 32, 'A', 1),
    kw: number('有功功率', 0, 7, 'kW', 2)
  },
  special: { indicator: 'power' },
  defaults: []
}
