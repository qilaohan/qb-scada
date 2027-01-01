import type { SymbolPen } from '../scene/scene'
import { draw } from '../devices/symbols.js'
import { profiles } from './componentSpec.js'
import { sampleFrame, phasesAt } from './frame'
import { buildItem, type StudioFiles } from './studio'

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

export function surface(width: number, height: number) {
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

export function paint(
  canvas: HTMLCanvasElement,
  frame: ReturnType<typeof sampleFrame>,
  flat: boolean,
  seconds: number,
  snapshot = false
) {
  const { p } = frame
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.clearRect(0, 0, canvas.width, canvas.height)
  const scale = Math.min((canvas.width - 24) / p.width!, (canvas.height - 24) / p.height!)
  c.save()
  c.translate(canvas.width / 2, canvas.height / 2)
  c.scale(scale, scale)
  const phases = phasesAt(frame, seconds)
  // 六片叶轮转过整片间距会与停机帧重合。截图固定在半片附近，实时预览按配置计时。
  if (snapshot && phases.spin != null && frame.state.speed !== 0) phases.spin = 0.08
  draw(c, {
    ...p,
    flat,
    name: '',
    hideName: true,
    live: frame.state.value,
    deviceState: frame.state,
    phases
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
  const low = sampleFrame(p, false)
  const high = sampleFrame(p, true)
  const effect = effectOf(p)
  const key = {
    rotor: 'spin',
    level: 'value',
    valve: 'opening',
    dial: 'value',
    alarm: 'alertState',
    switch: 'activeState',
    heat: 'heat'
  }[effect]
  if (low.stale || high.stale) throw Error('fields.js · 存在未匹配的点位，请使用模板的模拟属性路径')
  if (
    high.state[key] == null ||
    low.state[key] == null ||
    low.state[key] === high.state[key] ||
    (effect === 'rotor' && (!high.state.spin || high.state.speed === 0))
  )
    throw Error('fields.js · 请检查 ' + key + ' 联动，确保高低两组数据能驱动 ' + effect)
  const report = [
    motions[effect],
    '模拟联动（左→右）：' + JSON.stringify(low.state) + ' → ' + JSON.stringify(high.state)
  ]
  if (effect === 'level') {
    const backgrounds = p.component?.layers
      .filter((layer: unknown[]) => layer[0] === 'level')
      .map((layer: unknown[]) => layer.at(-1))
    const liquid = (frame: typeof low) => frame.state.waterColor || frame.state.tint || p.tint
    report.push(
      '液位窗底色材质 ' +
        backgrounds?.join('、') +
        '，由下向上填充的液体颜色（低→高）' +
        liquid(low) +
        ' → ' +
        liquid(high)
    )
  }
  for (const flat of [false, true]) {
    const frame = surface(320, 220)
    const c = frame.getContext('2d', { willReadFrequently: true })!
    const start = performance.now()
    paint(frame, low, flat, 0)
    const before = c.getImageData(0, 0, 320, 220).data
    ctx.drawImage(frame, 0, flat ? 220 : 0)
    paint(frame, high, flat, 0.4, true)
    const after = c.getImageData(0, 0, 320, 220).data
    const elapsed = performance.now() - start
    const changed = changedPixels(before, after)
    let visible = 0
    for (let i = 3; i < after.length; i += 4) if (after[i] > 20) visible++
    if (visible < 500 || changed < 8) throw Error('图形或动效不可见，请放大动态层并放在外壳前方')
    if (elapsed > 500) throw Error('绘制耗时过长，请减少重复图层')
    ctx.drawImage(frame, 320, flat ? 220 : 0)
    if (effect === 'rotor' && p.component) {
      const isolated = {
        ...p,
        component: {
          ...p.component,
          layers: p.component.layers.filter((layer: unknown[]) => layer[0] === 'rotor')
        }
      }
      const rotorFrame = surface(320, 220)
      const rotorCtx = rotorFrame.getContext('2d', { willReadFrequently: true })!
      paint(rotorFrame, { ...low, p: isolated }, flat, 0)
      const stopped = rotorCtx.getImageData(0, 0, 320, 220).data
      paint(rotorFrame, { ...high, p: isolated }, flat, 0.4, true)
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
  return { preview: sheet.toDataURL('image/png'), report: report.join('\n') }
}

export async function renderComponent(files: StudioFiles, signal = new AbortController().signal) {
  const node = await buildItem(files, signal)
  signal.throwIfAborted()
  return { node, ...inspect(node) }
}
