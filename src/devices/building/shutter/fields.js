import { number } from '../../fields.js'

export default {
  process: true,
  properties: { opening: number('卷帘开度', 0, 100, '%', 0) },
  special: { value: 'opening' },
  defaults: ['value']
}
