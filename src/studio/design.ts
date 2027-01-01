import type { DesignModel, DesignRequest, ScadaAIProvider } from '../ai-types'
import { DraftError, readStudioFiles } from './files'
import { compile } from './studio'
import { surface, describe, inspect, renderComponent } from './preview'

export type DesignApi = ScadaAIProvider
export async function referenceImage(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024)
    throw Error('请选择不超过 8 MB 的 JPG、PNG 或 WebP 图片')
  const bitmap = await createImageBitmap(file)
  try {
    if (bitmap.width * bitmap.height > 32000000) throw Error('图片像素过高，请先裁剪到设备区域')
    const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height))
    const canvas = surface(
      Math.max(1, Math.round(bitmap.width * scale)),
      Math.max(1, Math.round(bitmap.height * scale))
    )
    const c = canvas.getContext('2d')!
    c.fillStyle = '#fff'
    c.fillRect(0, 0, canvas.width, canvas.height)
    c.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const url = canvas.toDataURL('image/jpeg', 0.8)
    if (url.length > 700000) throw Error('图片过于复杂，请先裁剪')
    return { url, features: describe(canvas) }
  } finally {
    bitmap.close()
  }
}

export async function designComponent(
  api: DesignApi,
  model: DesignModel,
  input: Pick<DesignRequest, 'prompt' | 'motion'>,
  reference: Awaited<ReturnType<typeof referenceImage>> | undefined,
  signal: AbortSignal,
  status: (s: string) => void
) {
  const base = {
    ...input,
    modelId: model.id,
    reference: model.vision ? reference?.url : undefined,
    referenceFeatures: reference?.features
  }
  let previous: string | undefined, feedback: string | undefined
  const limit = Math.max(1, Math.min(3, Math.floor(api.attempts || 3)))
  for (let attempt = 1; attempt <= limit; attempt++) {
    signal.throwIfAborted()
    status('第 ' + attempt + ' 轮 · ' + (attempt === 1 ? '绘制设备' : '修正图形'))
    let test: Awaited<ReturnType<typeof renderComponent>>
    let draft
    try {
      draft = await api.design({ ...base, review: false, previous, feedback }, signal)
    } catch (e) {
      signal.throwIfAborted()
      if (!(e instanceof DraftError)) throw e
      feedback = e.message
      continue
    }
    signal.throwIfAborted()
    try {
      status('校验三个文件、属性联动与双视图动效')
      if (draft.files !== undefined) {
        const files = readStudioFiles(draft.files)
        previous = JSON.stringify(files)
        test = await renderComponent(files, signal)
      } else if (draft.program) {
        previous = draft.program
        const node = await compile(previous, signal)
        test = { node, ...inspect(node) }
      } else throw Error('模型未返回 index、draw、fields 三份源码')
    } catch (e) {
      signal.throwIfAborted()
      feedback = (e as Error).message.slice(0, 800)
      continue
    }
    if (api.review === false)
      return {
        ...test,
        attempt,
        feedback: '已通过本地校验，未启用 AI 复核',
        passed: true,
        visual: false
      }
    status(model.vision ? '正在验收双视图截图' : '正在复核绘图程序和检测报告')
    const result = await api.design(
      {
        ...base,
        review: true,
        previous,
        report: test.report,
        preview: model.vision ? test.preview : undefined
      },
      signal
    )
    signal.throwIfAborted()
    feedback = result.feedback
    if (result.passed || attempt === limit)
      return { ...test, attempt, feedback, passed: result.passed, visual: result.visual }
  }
  throw Error(limit + ' 轮绘制未通过检查。' + feedback)
}
