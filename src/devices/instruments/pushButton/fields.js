import { toggle } from '../../fields.js'

export default {
  process: true,
  properties: { running: toggle('按钮按下', 8) },
  special: { activeState: 'running' },
  defaults: ['activeState']
}
