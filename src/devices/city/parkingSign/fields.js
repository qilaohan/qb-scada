import { number } from '../../fields.js'

export default {
  process: true,
  properties: { free: number('剩余车位', 0, 200, '位', 0) },
  special: { value: 'free' },
  defaults: ['value']
}
