import { number, toggle } from '../../fields.js'

export default {
  properties: {
    charge: number('电量', 0, 100, '%', 0),
    charging: toggle('充电', 14),
    temperature: number('电芯温度', 20, 36, '℃', 1),
    kw: number('充放电功率', 5, 100, 'kW', 1)
  },
  special: { charge: 'charge', charging: 'charging' },
  defaults: []
}
