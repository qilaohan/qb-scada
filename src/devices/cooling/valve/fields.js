import { toggle, number } from '../../fields.js'

export default {
  properties: { opened: toggle('开阀', 5), opening: number('阀门开度', 0, 100, '%', 0) },
  special: { valve: 'opened', opening: 'opening' },
  defaults: []
}
