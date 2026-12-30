import { number, toggle } from '../../fields.js'

export default {
  process: true,
  properties: { value: number('进度', 0, 100, '%', 0), active: toggle('激活', 5) },
  special: {},
  defaults: []
}
