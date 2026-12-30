import { number, toggle } from '../../fields.js'

export default {
  process: true,
  properties: { opening: number('水阀开度', 0, 100, '%', 0), cooling: toggle('制冷模式', 30) },
  special: { opening: 'opening', activeState: 'cooling' },
  defaults: ['opening', 'activeState']
}
