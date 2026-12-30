import { toggle, number } from '../../fields.js'

export default {
  properties: {
    power: toggle('开灯', 5),
    brightness: number('亮度', 0, 100, '%', 0),
    watts: number('功率', 4, 24, 'W', 1),
    alarm: toggle('告警', 9)
  },
  special: { power: 'power', brightness: 'brightness', lightColor: 'power', flash: 'alarm' },
  defaults: []
}
