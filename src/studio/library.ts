import type { SymbolPen } from '../scene/scene'

import type { StudioFiles } from './studio'
import { ref, shallowRef } from 'vue'
import { scene, customNode } from '../scene/scene'
import { defaultId } from '../data/source'

export interface LibraryApi {
  get(): Promise<{ revision: number; content: string }>
  save(data: { revision: number; content: string }): Promise<number>
}
export type LibraryItem = SymbolPen & { studio?: StudioFiles }

// 仅个人库保留创作源码。画布、分享、预设导出只使用经过校验的图层和联动。
function normalize(items: LibraryItem[], keepSource = false): LibraryItem[] {
  const pens = scene({ version: 1, name: '个人组件', pens: items }).pens
  if (keepSource) {
    for (const [i, p] of pens.entries()) {
      const src = items[i].studio
      if (!p.component || !src) continue
      const { index, draw, fields } = src
      if ([index, draw, fields].every((s) => typeof s === 'string' && s.length <= 16000))
        Object.assign(p, { studio: { index, draw, fields } })
    }
  }
  return pens.filter((p) => p.category === 0)
}

export function useLibrary(api: LibraryApi) {
  const items = shallowRef<LibraryItem[]>([])
  const busy = ref(false)
  const failure = ref('')
  let revision = 0
  let loaded = false

  async function load() {
    if (busy.value) return
    busy.value = true
    failure.value = ''
    try {
      const data = await api.get()
      items.value = normalize(JSON.parse(data.content), true)
      revision = data.revision
      loaded = true
    } catch {
      loaded = false
      failure.value = '组件库加载或同步失败，本机原有组件已保留。'
    } finally {
      busy.value = false
    }
  }

  async function save(list: LibraryItem[]) {
    if (!loaded || busy.value) return false
    busy.value = true
    try {
      const next = normalize(list, true)
      const content = JSON.stringify(next)
      revision = await api.save({ revision, content })
      items.value = next
      return true
    } catch {
      loaded = false
      failure.value = '组件保存失败，请重新加载后再试。'
      return false
    } finally {
      busy.value = false
    }
  }
  return { items, busy, failure, load, save }
}

// 导出静态预设时解除设备和数据源绑定，剔除示例报文及业务事件。
export function systemPreset(item: SymbolPen) {
  const [pen] = normalize([
    {
      ...item,
      sourceId: defaultId,
      externalId: '',
      namePath: '',
      sampleJson: '',
      reactions: [],
      payloadText: '',
      onDo: 'none',
      connectedLines: []
    }
  ])
  if (!pen) throw Error('仅支持设备或基础图形')
  return { format: 'scada-preset/v1', pen }
}

export function parsePreset(raw: unknown) {
  const data = raw as { format?: string; pen: SymbolPen }
  if (data?.format === 'scada-component/v1' || data?.format === 'scada-component/v2')
    return customNode(data)
  if (data?.format !== 'scada-preset/v1') throw Error('系统组件格式无效')
  return systemPreset(data.pen).pen
}

const registered = import.meta.glob('../presets/*.json', { eager: true, import: 'default' })
export const systemPresets = Object.values(registered).map(parsePreset)

export function exportPreset(item: SymbolPen) {
  const file = new Blob([JSON.stringify(systemPreset(item), null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = (item.name || item.type) + '.scada-preset.json'
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
