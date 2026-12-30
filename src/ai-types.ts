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
