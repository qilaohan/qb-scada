import { toggle, number, choices } from '../../fields.js'

export default {
  process: true,
  properties: {
    running: toggle('运行', 8),
    temperature: number('回风温度', 18, 32, '℃', 1),
    setpoint: number('设定温度', 16, 30, '℃', 0),
    mode: choices('空调模式', '制冷', '制热', '送风', '除湿', '自动'),
    fanSpeed: choices('风速档位', '自动', '低风', '中风', '高风'),
    humidity: number('回风湿度', 35, 65, '%', 0),
    supplyTemp: number('送风温度', 16, 26, '℃', 1)
  },
  special: { air: 'running', modeName: 'mode', value: 'temperature' },
  defaults: ['air', 'modeName', 'value']
}
