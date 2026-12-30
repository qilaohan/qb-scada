import { defaultSource } from '../data/source'
import { scene } from '../scene/scene'

// 脱敏图纸只保留来源编号和类型。外部点位等待宿主报文，不能用模拟值代替。
export function displayScene(content: string) {
  const doc = JSON.parse(content)
  const hostSources: string[] = []
  doc.sources = doc.sources?.length
    ? doc.sources.map((s: { type: string; id: string }, index: number) => {
        if (s.type !== '模拟数据') hostSources.push(s.id)
        return { ...defaultSource(), name: '数据源 ' + (index + 1), id: s.id }
      })
    : [defaultSource()]
  return { drawing: scene(doc), hostSources, cursor: doc.sync as number | undefined }
}
