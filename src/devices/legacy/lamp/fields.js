import { toggle, choices } from '../../fields.js'

export default {
  properties: { active: toggle('点亮', 5), status: choices('状态', 'RUNNING', 'STOPPED', 'FAULT') },
  special: { power: 'active', indicator: 'status' },
  defaults: []
}
