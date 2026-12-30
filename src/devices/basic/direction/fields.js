import { number, toggle } from '../../fields.js'

export default {
  properties: {
    value: number('进度', 0, 100, '%', 0),
    active: toggle('激活', 5),
    angle: number('方向', 0, 360, '°', 0)
  },
  special: { angle: 'angle' },
  defaults: []
}
