import { number, toggle } from '../../fields.js'

export default {
  properties: {
    charge: number('电量', 0, 100, '%', 0),
    charging: toggle('充电', 5),
    voltage: number('电压', 46, 54, 'V', 1)
  },
  special: { charge: 'charge', charging: 'charging' },
  defaults: []
}
