import { choices, number, toggle } from '../../fields.js'

export default {
  properties: {
    open: choices('闸杆状态', 'OPEN', 'CLOSED'),
    angle: number('闸杆角度', 0, 90, '°', 0),
    gateOpen: toggle('开启', 4)
  },
  special: { gate: 'open', gateAngle: 'angle', indicator: 'online' },
  defaults: []
}
