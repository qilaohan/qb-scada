import type { ScadaAIProvider } from './ai-types'
import { DraftError, readStudioFiles } from './studio/files'
import instructions from '../skills/scada-component/scripts.md?raw'
export const componentPrompt = instructions
export type * from './ai-types'

export interface AIConfig {
  baseURL: string
  apiKey?: string
  model: string
  vision?: boolean
  review?: boolean
  attempts?: number
}

async function request(config: AIConfig, path: string, signal?: AbortSignal, body?: unknown) {
  const url = new URL(config.baseURL.trim().replace(/\/+$/, '') + '/' + path)
  if (
    !['https:', 'http:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw Error('请检查模型服务地址')
  const timeout = AbortSignal.timeout(180000)
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    redirect: 'error',
    credentials: 'omit',
    headers: {
      ...(config.apiKey ? { Authorization: 'Bearer ' + config.apiKey } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  })
  if (!res.ok) throw Error('模型接口请求失败（HTTP ' + res.status + '）')
  return res.json()
}

export async function listModels(config: AIConfig): Promise<string[]> {
  const result = await request(config, 'models')
  if (!Array.isArray(result.data)) throw Error('接口未返回模型列表，请手动填写模型名')
  return result.data
    .map((item: { id: string }) => item.id)
    .filter((id: unknown) => typeof id === 'string')
}

export function createOpenAIProvider(options: AIConfig): ScadaAIProvider {
  const config = { ...options }
  const { model, vision = false } = config
  return {
    attempts: config.attempts,
    review: config.review,
    async models() {
      return [{ id: 1, name: model, model, vision }]
    },
    async design(input, signal) {
      const system = input.review
        ? componentPrompt +
          '\n当前只做验收。检查 previous 中三份源码的 profile、联动路径及参数是否实现动效需求，对照检测报告及可用截图核对轮廓、配色、遮挡。变化像素只能证明画面变化。逐项核对左右状态变化的部位、方向和颜色是否符合需求，特别是液位升高时用户指定的液体颜色面积是否从底部向上增大。周期和转向按源码判断。没有截图时不声称看过图片。仅返回 JSON {"passed":true,"feedback":"中文结论或具体到文件的修正建议"}。'
        : componentPrompt
      const { reference, preview, ...details } = input
      const text =
        '设备需求、动效及检测上下文：' +
        JSON.stringify(details) +
        (vision && reference ? ' 第一张是参考图。' : '') +
        (vision && preview ? ' 最后一张为双视图，上排立体下排平面，左停右启。' : '')
      const images = vision ? [reference, preview].filter(Boolean) : []
      const content = images.length
        ? [
            { type: 'text', text },
            ...images.map((url) => ({ type: 'image_url', image_url: { url } }))
          ]
        : text
      const response = await request(config, 'chat/completions', signal, {
        model,
        stream: false,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content }
        ]
      })
      const answer = response.choices?.[0]?.message?.content
      if (
        typeof answer !== 'string' ||
        !answer.trim() ||
        answer.length > (input.review ? 16000 : 100000)
      ) {
        if (!input.review) throw new DraftError('模型输出为空或超过 100000 字符，请精简三份源码')
        throw Error('模型复核结果为空或过长')
      }
      const result = answer
        .trim()
        .replace(/^```(?:javascript|js|json)?\s*/i, '')
        .replace(/```$/, '')
        .trim()
      const visual = !!images.length
      if (!input.review) {
        try {
          return { files: readStudioFiles(JSON.parse(result)), visual }
        } catch (e) {
          throw new DraftError(
            e instanceof SyntaxError
              ? '请返回合法 JSON 对象，index、draw、fields 均为字符串，注意转义双引号与换行'
              : (e as Error).message
          )
        }
      }
      const verdict = JSON.parse(result)
      if (typeof verdict?.passed !== 'boolean' || typeof verdict.feedback !== 'string')
        throw Error('模型复核结果无效')
      return { passed: verdict.passed, feedback: verdict.feedback.slice(0, 800), visual }
    }
  }
}
