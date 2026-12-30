import { number, toggle } from '../../fields.js'

export default {
  process: true,
  properties: {
    level: number('液位', 0, 4, 'm', 2),
    high: toggle('高水位', 5),
    running: toggle('运行', 5)
  },
  special: { value: 'level', wave: 'running', waterColor: 'level' },
  defaults: ['value', 'wave']
}
