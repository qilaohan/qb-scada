import DrawingWorker from './drawing.worker.js?worker&inline'
import type { DesignModel, DesignRequest, ScadaAIProvider } from '../ai-types'
import type { SymbolPen } from '../scene/scene'
import { customNode } from '../scene/scene'
import { draw } from '../devices/symbols.js'
import { profiles } from './componentSpec.js'

export type DesignApi = ScadaAIProvider
export const motions = {
  rotor: '叶轮随启停旋转，频率调速',
  level: '液位升降，运行时水面波动',
  valve: '阀片随开度转动',
  dial: '压力驱动指针偏转',
  alarm: '堵塞时指示灯变红',
  switch: '开关切换指示灯',
  heat: '换热运行时亮起'
}
export function effectOf(p: SymbolPen) {
  return profiles[p.type as keyof typeof profiles] as keyof typeof motions
}

function surface(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

// 低分辨率空间色图供纯文本模型参考。角点估算背景，保留主色及相对位置。
export function describe(canvas: HTMLCanvasElement) {
  const grid = surface(24, 18)
  const c = grid.getContext('2d')!
  c.fillStyle = '#ffffff'
  c.fillRect(0, 0, 24, 18)
  c.imageSmoothingQuality = 'high'
  c.drawImage(canvas, 0, 0, 24, 18)
  const data = c.getImageData(0, 0, 24, 18).data
  const pixels = Array.from({ length: 432 }, (_, i) => Array.from(data.slice(i * 4, i * 4 + 3)))
  const distance = (a: number[], b: number[]) => a.reduce((s, v, j) => s + (v - b[j]) ** 2, 0)
  const corners = [pixels[0], pixels[23], pixels[408], pixels[431]]
  const cost = (a: number[]) => corners.reduce((s, p) => s + distance(a, p), 0)
  const palette = [corners.sort((a, b) => cost(a) - cost(b))[0]]
  while (palette.length < 8) {
    const farthest = pixels
      .map((p) => ({ p, d: Math.min(...palette.map((q) => distance(p, q))) }))
      .sort((a, b) => b.d - a.d)[0]
    if (farthest.d < 1800) break
    palette.push(farthest.p)
  }
  const keys = '.ABCDEFG'
  const map = pixels
    .map((p, i) => {
      const ds = palette.map((q) => distance(p, q))
      return keys[ds.indexOf(Math.min(...ds))] + (i % 24 === 23 ? '\n' : '')
    })
    .join('')
  const colors = palette
    .map((p, i) => keys[i] + '=#' + p.map((n) => n.toString(16).padStart(2, '0')).join(''))
    .join(' ')
  return canvas.width + '×' + canvas.height + ' ' + colors + '\n' + map
}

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

export function compile(program: string, signal: AbortSignal): Promise<SymbolPen> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    const worker = new DrawingWorker()
    const stop = () => {
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
      worker.terminate()
    }
    const cancel = () => {
      stop()
      reject(Error('已取消'))
    }
    const timer = setTimeout(() => {
      stop()
      reject(Error('绘图超时，请简化循环'))
    }, 5000)
    signal.addEventListener('abort', cancel, { once: true })
    worker.onmessage = ({ data }) => {
      stop()
      try {
        if (data.error) throw Error(data.error)
        resolve(customNode(data.component))
      } catch (e) {
        reject(e)
      }
    }
    worker.onerror = () => {
      stop()
      reject(Error('绘图解释器加载失败'))
    }
    worker.postMessage(program)
  })
}

export function paint(
  canvas: HTMLCanvasElement,
  p: SymbolPen,
  flat: boolean,
  active: boolean,
  phase: number
) {
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.clearRect(0, 0, canvas.width, canvas.height)
  const scale = Math.min((canvas.width - 24) / p.width!, (canvas.height - 24) / p.height!)
  c.save()
  c.translate(canvas.width / 2, canvas.height / 2)
  c.scale(scale, scale)
  const fraction = active ? 0.78 : 0.18
  draw(c, {
    ...p,
    flat,
    name: '',
    hideName: false,
    live: (p.min ?? 0) + fraction * ((p.max ?? 100) - (p.min ?? 0)),
    deviceState: {
      spin: active,
      opening: fraction * 100,
      activeState: active,
      alertState: active,
      heat: active
    },
    phases: { spin: active ? phase : 0, wave: active ? phase : 0 }
  })
  c.restore()
}

// 对比最终画面和动态层单独绘制的变化量，避免外壳遮住叶轮后仅剩几像素也通过。
function changedPixels(before: Uint8ClampedArray, after: Uint8ClampedArray) {
  let changed = 0
  for (let i = 0; i < after.length; i += 4) {
    if (
      Math.abs(before[i] - after[i]) +
        Math.abs(before[i + 1] - after[i + 1]) +
        Math.abs(before[i + 2] - after[i + 2]) >
      24
    )
      changed++
  }
  return changed
}
export function inspect(p: SymbolPen) {
  const sheet = surface(640, 440)
  const ctx = sheet.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 640, 440)
  const report = [motions[effectOf(p)]]
  for (const flat of [false, true]) {
    const frame = surface(320, 220)
    const c = frame.getContext('2d', { willReadFrequently: true })!
    const start = performance.now()
    paint(frame, p, flat, false, 0)
    const before = c.getImageData(0, 0, 320, 220).data
    ctx.drawImage(frame, 0, flat ? 220 : 0)
    paint(frame, p, flat, true, 0.08)
    const after = c.getImageData(0, 0, 320, 220).data
    const elapsed = performance.now() - start
    const changed = changedPixels(before, after)
    let visible = 0
    for (let i = 3; i < after.length; i += 4) if (after[i] > 20) visible++
    if (visible < 500 || changed < 8) throw Error('图形或动效不可见，请放大动态层并放在外壳前方')
    if (elapsed > 500) throw Error('绘制耗时过长，请减少重复图层')
    ctx.drawImage(frame, 320, flat ? 220 : 0)
    if (effectOf(p) === 'rotor' && p.component) {
      const isolated = {
        ...p,
        component: {
          ...p.component,
          layers: p.component.layers.filter((layer: unknown[]) => layer[0] === 'rotor')
        }
      }
      const rotorFrame = surface(320, 220)
      const rotorCtx = rotorFrame.getContext('2d', { willReadFrequently: true })!
      paint(rotorFrame, isolated, flat, false, 0)
      const stopped = rotorCtx.getImageData(0, 0, 320, 220).data
      paint(rotorFrame, isolated, flat, true, 0.08)
      const moving = rotorCtx.getImageData(0, 0, 320, 220).data
      if (changed < changedPixels(stopped, moving) * 0.75 || changed < visible * 0.02)
        throw Error('叶轮过小或被遮挡，请增大 rotor，放在最前方，不在叶轮上叠加圆盘或装饰')
    }
    report.push(
      (flat ? '正视' : '轴测') +
        '双帧耗时' +
        elapsed.toFixed(1) +
        'ms，变化像素' +
        changed +
        '，运行图采样：' +
        describe(frame)
    )
  }
  return { preview: sheet.toDataURL('image/jpeg', 0.84), report: report.join('\n') }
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
    const draft = await api.design({ ...base, review: false, previous, feedback }, signal)
    signal.throwIfAborted()
    previous = draft.program
    if (!previous) throw Error('模型未返回绘图程序')
    let node: SymbolPen
    let test: ReturnType<typeof inspect>
    try {
      status('校验绘图指令与双视图动效')
      node = await compile(previous, signal)
      test = inspect(node)
    } catch (e) {
      signal.throwIfAborted()
      feedback = (e as Error).message.slice(0, 800)
      continue
    }
    if (api.review === false)
      return {
        node,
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
      return { node, attempt, feedback, passed: result.passed, visual: result.visual }
  }
  throw Error(limit + ' 轮绘制未通过检查。' + feedback)
}
