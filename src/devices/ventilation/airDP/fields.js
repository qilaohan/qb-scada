import { number, toggle } from '../../fields.js'

export default {
  process: true,
  properties: {
    differential: number('过滤压差', 35, 260, 'Pa', 0),
    blocked: toggle('堵塞报警', 5)
  },
  special: { alertState: 'blocked' },
  defaults: ['alertState']
}
