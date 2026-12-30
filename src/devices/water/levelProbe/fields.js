import { number, toggle } from '../../fields.js'

export default {
  properties: { level: number('液位', 0, 4, 'm', 2), alarm: toggle('告警', 9) },
  special: { value: 'level', waterColor: 'level', flash: 'alarm' },
  defaults: ['value']
}
