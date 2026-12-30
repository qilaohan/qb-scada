import { toggle, number } from '../../fields.js'

export default {
  process: true,
  properties: { running: toggle('换热运行', 25), load: number('负荷', 0, 100, '%', 0) },
  special: { heat: 'running' },
  defaults: ['heat']
}
