import { toggle, number } from '../../fields.js'

export default {
  process: true,
  properties: {
    running: toggle('运行', 8),
    opened: toggle('进水电磁阀开启', 12),
    flow: number('流速', 0.3, 2.5, 'm/s', 2),
    reverse: toggle('反向', 10)
  },
  special: {},
  defaults: []
}
