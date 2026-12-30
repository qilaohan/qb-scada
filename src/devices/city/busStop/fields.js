import { number } from '../../fields.js'

export default {
  process: true,
  properties: { eta: number('预计到站时间', 0, 15, '分', 0) },
  special: { value: 'eta' },
  defaults: ['value']
}
