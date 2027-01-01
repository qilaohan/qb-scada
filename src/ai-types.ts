import type { StudioFiles } from './studio/files'
export type { StudioFiles } from './studio/files'
export type DesignModel = { id: number; name: string; model: string; vision: boolean }
export interface DesignRequest {
  modelId: number
  prompt: string
  motion?: string
  reference?: string
  referenceFeatures?: string
  preview?: string
  previous?: string
  feedback?: string
  report?: string
  review: boolean
}
export type DesignResult = {
  files?: StudioFiles
  /** @deprecated 兼容只返回 g.component 绘图语句的旧服务。 */
  program?: string
  passed?: boolean
  feedback?: string
  visual: boolean
}
export interface ScadaAIProvider {
  attempts?: number
  review?: boolean
  models(): Promise<DesignModel[]>
  design(request: DesignRequest, signal: AbortSignal): Promise<DesignResult>
}
