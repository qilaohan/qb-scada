import { choices, number } from '../../fields.js'

export default {
  properties: {
    area: choices('分区', '一层', '二层'),
    occupancy: number('使用率', 0, 100, '%', 0)
  },
  special: {},
  defaults: []
}
