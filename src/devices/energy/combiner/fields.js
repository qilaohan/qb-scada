import { toggle, number } from '../../fields.js'

export default {
  properties: {
    generating: toggle('发电', 15),
    kw: number('发电功率', 1, 36, 'kW', 1),
    voltage: number('直流电压', 430, 760, 'V', 1),
    current: number('汇流电流', 0, 84, 'A', 1)
  },
  special: { indicator: 'generating', generation: 'generating' },
  defaults: []
}
