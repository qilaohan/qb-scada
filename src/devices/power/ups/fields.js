import { toggle, number } from '../../fields.js'

export default {
  properties: {
    power: toggle('供电', 15),
    voltage: number('电压', 215, 235, 'V', 1),
    current: number('电流', 1, 32, 'A', 1),
    charge: number('电量', 0, 100, '%', 0)
  },
  special: { indicator: 'power', charge: 'charge' },
  defaults: []
}
