import { number, toggle } from '../../fields.js'

export default {
  properties: {
    primary: number('一次侧温度', 50, 75, '℃', 1),
    secondary: number('二次侧温度', 32, 48, '℃', 1),
    running: toggle('运行', 8)
  },
  special: { heat: 'running' },
  defaults: []
}
