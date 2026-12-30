import { toggle, number } from '../../fields.js'

export default {
  properties: { generating: toggle('发电', 15), watts: number('发电功率', 60, 420, 'W', 1) },
  special: { indicator: 'generating' },
  defaults: []
}
