import { number, toggle } from '../../fields.js'

export default {
  properties: { opening: number('叶片开度', 0, 100, '%', 0), running: toggle('运行', 8) },
  special: { opening: 'opening' },
  defaults: []
}
