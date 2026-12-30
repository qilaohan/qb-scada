import { number, toggle } from '../../fields.js'

export default {
  properties: {
    floor: number('当前楼层', 1, 22, '层', 0),
    door: toggle('开门', 5),
    running: toggle('运行', 8)
  },
  special: { value: 'floor', door: 'door', indicator: 'running' },
  defaults: ['value']
}
