import { toggle, number, choices } from '../../fields.js'

export default {
  process: true,
  properties: {
    running: toggle('运行', 8),
    temperature: number('室内温度', 18, 32, '℃', 1),
    setpoint: number('设定温度', 16, 30, '℃', 0),
    mode: choices('空调模式', '制冷', '制热', '送风', '除湿', '自动'),
    fanSpeed: choices('风速档位', '自动', '低风', '中风', '高风'),
    airflow: number('风量', 800, 2500, 'm³/h', 0),
    pressure: number('静压', 20, 150, 'Pa', 0)
  },
  special: { air: 'running', modeName: 'mode' },
  defaults: ['air', 'modeName']
}
