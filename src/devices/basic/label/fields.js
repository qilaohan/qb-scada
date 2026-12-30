import { choices, number } from '../../fields.js'

export default {
  properties: {
    text: choices('内容', '正常运行', '检查设备'),
    temperature: number('温度', 18, 28, '℃', 1),
    value: number('数值', 0, 100, '', 1)
  },
  special: { text: 'text', value: 'value' },
  defaults: []
}
