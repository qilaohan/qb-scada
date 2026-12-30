import draw from './draw.js'
import fields from './fields.js'

export default {
  type: 'breaker',
  label: '断路器',
  category: '供配电系统',
  width: 122,
  height: 148,
  unit: '',
  sample: 1,
  aliases: '常用组态 空气开关 空开 分闸 合闸 供配电',
  stage: 'iso',
  noPipe: true,
  draw,
  fields
}
