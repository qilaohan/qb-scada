import { toggle } from '../../fields.js'

export default {
  properties: { wet: toggle('浸水', 5) },
  special: { flash: 'wet', wet: 'wet' },
  defaults: []
}
