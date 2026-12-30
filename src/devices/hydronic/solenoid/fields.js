import { toggle } from '../../fields.js'

export default {
  process: true,
  properties: { opened: toggle('阀门开启', 12) },
  special: { activeState: 'opened' },
  defaults: ['activeState']
}
