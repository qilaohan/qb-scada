import { toggle, number } from '../../fields.js'

export default {
  properties: {
    charging: toggle('充电', 5),
    charging_power: number('充电功率', 2, 7, 'kW', 1),
    charge: number('电量', 0, 100, '%', 0)
  },
  special: { charging: 'charging', charge: 'charge' },
  defaults: []
}
