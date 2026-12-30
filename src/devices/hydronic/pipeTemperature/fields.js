import { number } from '../../fields.js'

export default {
  process: true,
  properties: {
    temperature: number('水温', 30, 68, '℃', 1),
    primaryIn: number('一次供水', 65, 75, '℃', 1),
    primaryOut: number('一次回水', 42, 48, '℃', 1),
    secondaryOut: number('二次供水', 50, 58, '℃', 1),
    secondaryIn: number('二次回水', 33, 41, '℃', 1)
  },
  special: { value: 'temperature' },
  defaults: ['value']
}
