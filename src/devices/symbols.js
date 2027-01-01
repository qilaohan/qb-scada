// 注册表只依赖 ES 模块，可供编辑器、绘制 Worker 与独立 SDK 共用。
import { devices, deviceMap } from './registry.js'
export const baseTint = '#357eae'
const kinds = (predicate) => new Set(devices.filter(predicate).map((d) => d.type))
export const legacyKinds = kinds((d) => d.category === '旧版兼容')
export const basicKinds = kinds((d) => d.category === '基础图形')
const ductKinds = kinds((d) => d.stage === 'duct')
const nonPipeKinds = kinds((d) => d.noPipe)
/** @type {Record<string, [string, number, number, string, number, string]>} */
export const catalog = Object.fromEntries(
  devices.map(({ type, label, width, height, unit, sample }) => [
    type,
    [label, width, height, unit, sample, baseTint]
  ])
)
export const aliases = Object.fromEntries(
  devices.filter((d) => d.aliases).map((d) => [d.type, d.aliases])
)
const categories = new Map()
for (const { type, category } of devices) {
  if (legacyKinds.has(type)) continue
  if (!categories.has(category)) categories.set(category, [])
  categories.get(category).push(type)
}
/** @type {string[][]} */
export const groups = Array.from(categories, ([category, keys]) => [category, keys.join(' ')])

// 管口按图元原始尺寸定义，绘制和创建锚点共用，旋转与缩放交由引擎处理。
export const fittingPorts = {
  pipeFlange: [
    { id: 'left', x: 0, y: 13 },
    { id: 'right', x: 44, y: 13 }
  ],
  pipeCoupling: [
    { id: 'left', x: 0, y: 11 },
    { id: 'right', x: 60, y: 11 }
  ],
  pipeElbow: [
    { id: 'left', x: 0, y: 11 },
    { id: 'bottom', x: 37, y: 48 }
  ]
}
// 仅用于绘制，保存图纸时由 scene 丢弃，避免复制管线属性后与真实连线脱节。
/** @returns {{anchor: string, color: string, lineWidth: number}[]} */
export function portStyles(node, byId) {
  if (!node.connectedLines?.length || node.component || !supportsFlanges(node.type)) return []
  return node.connectedLines.map(({ penId, anchor }) => {
    const line = byId.get(penId)
    return { anchor, color: line?.color || '#308aca', lineWidth: line?.lineWidth || 5 }
  })
}
export function supportsFlanges(type) {
  return (
    type in catalog &&
    !basicKinds.has(type) &&
    !legacyKinds.has(type) &&
    !ductKinds.has(type) &&
    !nonPipeKinds.has(type) &&
    !Object.hasOwn(fittingPorts, type) &&
    !['teeJoint', 'gauge', 'thermometer'].includes(type)
  )
}
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16)
  return (
    '#' +
    [16, 8, 0]
      .map((i) => {
        const b = (n >> i) & 255
        return Math.round(b + (amount > 0 ? 255 - b : b) * amount)
      })
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  )
}
export function draw(c, p) {
  const device = p.deviceState || {},
    ph = p.phases || {}
  if (device.visible === false) return
  const config = (k) => p.linkages?.find((r) => r.key === k)
  const flat = p.flat === true
  const tau = Math.PI * 2
  const k = p.type,
    [, baseWidth, H] = catalog[k]
  // 文本类图元按实际可用宽度排版，窄标签不能随外框一起横向压缩。
  const W = k === 'label' || k === 'zoneTitle' ? Math.max(8, (p.width * H) / p.height) : baseWidth
  const v = p.live === undefined ? p.sample : p.live
  const missing = v == null,
    on = device.power ?? (!missing && v > 0)
  const alarm = !missing && p.alarmEnabled && (v >= p.high || v <= p.low)
  const orange = '#d97910',
    steel = '#abc1d1',
    ink = '#263e56',
    dark = '#354e65',
    white = '#f9fcff'

  const t =
    device.tint === null
      ? '#8494a3'
      : device.tint || (missing ? '#8494a3' : alarm ? '#da5c30' : p.tint || '#317cad')
  const state =
    device.indicator === null
      ? '#8494a3'
      : device.indicator || (missing ? orange : alarm ? '#ce402e' : on ? '#079779' : '#768698')
  const pct = Math.min(1, Math.max(0, ((v || 0) - (p.min ?? 0)) / ((p.max ?? 100) - (p.min ?? 0))))
  const value = missing
    ? config('value')?.empty || '—'
    : p.digits == null
      ? String(v)
      : Number(v).toFixed(p.digits)
  const name = device.text ?? (device.name || p.name || ''),
    mid = W / 2
  c.save()
  c.translate(p.x, p.y)
  c.scale(p.width / W, p.height / H)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.globalAlpha *= (device.opacity ?? 100) / 100
  if (ph.pulse != null)
    c.globalAlpha *= 1 - ((config('pulse')?.amount ?? 40) / 200) * (1 - Math.cos(ph.pulse * tau))
  if (ph.rotate != null || device.angle != null) {
    c.translate(mid, H / 2)
    c.rotate((ph.rotate ?? 0) * tau + ((device.angle ?? 0) * Math.PI) / 180)
    c.translate(-mid, -H / 2)
  }
  function paint(fill, stroke, sw = 1) {
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = sw
      c.stroke()
    }
  }
  function box(x, y, w, h, r, ...style) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    paint(...style)
  }
  function oval(x, y, a, b, ...style) {
    c.beginPath()
    c.ellipse(x, y, a, b, 0, 0, Math.PI * 2)
    paint(...style)
  }
  function path(points, ...style) {
    c.beginPath()
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    if (style[0]) c.closePath()
    paint(...style)
  }
  function grad(x, y, w, h, ...colors) {
    if (flat) return colors[Math.floor(colors.length / 2)]
    const g = c.createLinearGradient(x, y, x + w, y + h)
    colors.forEach((clr, i) => g.addColorStop(i / (colors.length - 1), clr))
    return g
  }
  function text(s, x, y, size = 14, clr = ink, align = 'center', max = W - 6) {
    c.fillStyle = device.caption || clr
    c.font = '600 ' + size + 'px "Segoe UI","Microsoft YaHei",sans-serif'
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillText(s, x, y, max)
  }
  let hasBadge = false
  function badge() {
    if (!name || p.hideName) return
    hasBadge = true
    const fs = p.fontPx || 14
    const dot = device.indicator !== undefined
    const y = H - 12
    if (dot) oval(14, y, 4, 4, state)
    text(
      name,
      mid + (dot ? 6 : 0),
      y,
      fs,
      missing || alarm ? state : p.captionColor || ink,
      'center',
      W - (dot ? 32 : 14)
    )
  }
  if (ph.float != null)
    c.translate(0, (-(config('float')?.amount ?? 40) / 6) * Math.sin(ph.float * tau))
  const deepSteel = '#21394e'
  const metalCap = (x, y, r) => grad(x - r, y - r, r * 2, r * 2, white, steel, dark, steel)
  const { stage, draw: render, size: ac } = deviceMap[k]
  function basicShape() {
    const y = H / 2
    const line = (pts, color, width) => path(pts, null, color, width)
    const metal = grad(0, 0, 0, H, shade(t, 0.32), t, shade(t, -0.16))
    const polygon = (n, offset = -Math.PI / 2, star = false) =>
      Array.from({ length: n }, (_, i) => {
        const angle = offset + (tau * i) / n
        const r = star && i % 2 ? 0.45 : 1
        return [mid + Math.cos(angle) * r * (mid - 1), y + Math.sin(angle) * r * (y - 1)]
      })
    render({
      box,
      W,
      H,
      t,
      y,
      mid,
      oval,
      c,
      tau,
      paint,
      path,
      polygon,
      line,
      metal,
      shade,
      white,
      device,
      on
    })
    if (!p.hideName && name) text(name, mid, y, p.fontPx || 15, p.captionColor || ink)
  }
  // 斜投影视图，前面板、背板和纵向导轨共享一组投影参数。
  function airSegment() {
    const dx = flat ? 0 : k === 'supplyBlower' ? 66 : 48,
      dy = 30
    const w = W - dx - 12,
      h = H - dy - 48,
      slope = flat ? 0 : 0.14
    const body = shade(t, 0.45),
      edge = shade(t, -0.38),
      highlight = shade(t, 0.87)
    const fault = device.alertState === true
    const accent = fault ? '#e88039' : t
    const line = (points, col, weight = 1) => path(points, null, col, weight)
    c.save()
    c.translate(6, dy + 4)
    c.transform(1, slope, 0, 1, 0, 0)
    const z = flat ? 0 : dy + dx * slope
    const sheet = (x, y, width, height, depth, color) => {
      const a = dx * depth,
        b = z * depth
      path(
        [
          [x, y],
          [x + a, y - b],
          [x + width + a, y - b],
          [x + width, y]
        ],
        grad(x, y - b, width, b, shade(color, 0.64), shade(color, 0.22)),
        shade(color, -0.14),
        0.8
      )
      path(
        [
          [x + width, y],
          [x + width + a, y - b],
          [x + width + a, y + height - b],
          [x + width, y + height]
        ],
        grad(x + width, y, a, height, shade(color, -0.2), shade(color, -0.46)),
        shade(color, -0.39),
        0.8
      )
      box(
        x,
        y,
        width,
        height,
        1,
        grad(x, y, width * 0.3, height, shade(color, 0.24), color, shade(color, -0.08)),
        shade(color, -0.27),
        0.8
      )
      line(
        [
          [x, y],
          [x + width, y],
          [x + width + a, y - b]
        ],
        white,
        0.9
      )
    }
    path(
      [
        [0, h + 4],
        [w, h + 4],
        [w + dx, h - z + 4],
        [w + dx - 9, h - z + 16],
        [w + 2, h + 11],
        [6, h + 10]
      ],
      flat ? 'transparent' : 'rgba(30,66,94,.12)'
    )
    sheet(0, h - 6, w, 8, 1, edge)
    sheet(0, 5, w, h - 12, 1, body)
    box(5, 10, w - 10, h - 21, 1, grad(0, 0, w, h, '#163347', '#3a536b', '#142c40'), edge, 2)
    // 风道内侧的斜切面
    path(
      [
        [6, 11],
        [20, 22],
        [20, h - 24],
        [6, h - 12]
      ],
      '#617f95'
    )
    path(
      [
        [6, h - 12],
        [20, h - 24],
        [w - 8, h - 24],
        [w - 6, h - 12]
      ],
      '#819cb0'
    )
    sheet(0, 0, w, 8, 1, t)
    for (let i = 1; i < 4; i++)
      line(
        [
          [(i * w) / 4, 0],
          [(i * w) / 4 + dx, -z]
        ],
        shade(t, -0.1),
        0.75
      )
    if (!flat)
      for (let j = 1; j <= 4; j++)
        line(
          [
            [w + 8, 12 + j * 5],
            [w + dx - 7, 12 + j * 5 - z + 9]
          ],
          edge,
          1.6
        )
    for (const x of [2, w - 6]) {
      box(x, 8, 4, h - 15, 0, grad(x, 0, 5, 0, white, steel, edge))
      for (const y of [5, h - 4]) oval(x + 1.8, y, 1.4, 1.4, highlight, edge, 0.5)
    }
    render({
      h,
      device,
      path,
      w,
      grad,
      edge,
      highlight,
      dark,
      box,
      body,
      steel,
      sheet,
      t,
      shade,
      accent,
      line,
      oval,
      fault,
      flat,
      white,
      deepSteel,
      c,
      ph,
      tau,
      paint,
      metalCap
    })
    c.restore()
    if (flat && p.connectedLines?.some((l) => l.anchor === 'top')) {
      box(mid - 2, 0, 4, dy + 4, 0, steel, dark, 1)
    }
    if (k === 'coilSection') {
      for (const x of [mid, mid + 28]) {
        if (!p.connectedLines?.some((l) => l.anchor === (x === mid ? 'bottom' : 'out2'))) continue
        box(x - 4, H - 49, 8, 49, 1, grad(x - 4, 0, 8, 0, dark, white, steel, dark), dark, 0.6)
        box(x - 7, H - 19, 14, 6, 1, metalCap(x, H - 16, 7), dark)
      }
    }
    badge()
  }
  function generated() {
    c.save()
    const v2 = p.component.format === 'scada-component/v2'
    const bodyHeight = v2 && p.hideName ? H : H - 24
    c.translate(v2 ? W * (flat ? 0.024 : 0.046) : 0, v2 ? bodyHeight * 0.04 : flat ? 0 : H * 0.065)
    c.scale(W / 105, bodyHeight / 108)
    const palette = { theme: t, steel, dark, light: white, accent: orange }
    const edge = shade(t, -0.56)
    if (!flat) c.transform(0.87, 0.18, 0, 0.84, 2, v2 ? 0 : -2)
    for (const layer of p.component.layers) {
      const [shape, x, y, w, h] = layer
      const material = layer.at(-1)
      const color = palette[material] ?? material
      if (shape === 'path') {
        const points = []
        for (let i = 1; i < layer.length - 1; i += 2) points.push([layer[i], layer[i + 1]])
        path(points, color, shade(color, -0.32), 0.45)
        continue
      }
      if (shape === 'curve') {
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(w, h, layer[5], layer[6])
        paint(null, shade(color, -0.4), layer[7])
        paint(null, color, layer[7] * 0.76)
        if (!flat) paint(null, shade(color, 0.6), layer[7] * 0.18)
        continue
      }
      const cx = x + w / 2,
        cy = y + h / 2
      const depth = Math.min(w * 0.32, h * 0.6, 8)
      if (shape === 'shadow') {
        if (!flat) oval(cx, cy, w / 2, h / 2, 'rgba(27,52,75,0.16)')
      } else if (shape === 'barrel' || shape === 'pipe' || shape === 'gradient') {
        const cap = shape === 'gradient' || flat ? 0 : Math.min(w * 0.16, h * 0.22)
        const metal = grad(
          x,
          y,
          0,
          h,
          shade(color, -0.18),
          shade(color, 0.58),
          color,
          shade(color, -0.44)
        )
        if (cap) oval(x + cap, cy, cap, h / 2, metal, edge, 0.45)
        box(x + cap, y, w - 2 * cap, h, 0, metal, edge, 0.45)
        if (cap) {
          oval(x + w - cap, cy, cap, h / 2, shade(color, -0.18), white, 0.55)
          oval(x + w - cap, cy, cap * 0.72, h * 0.38, shape === 'pipe' ? ink : color, edge, 0.4)
        }
      } else if (shape === 'flange' || shape === 'bolt') {
        oval(cx, cy, w / 2, h / 2, metalCap(cx, cy, Math.max(w, h) / 2), ink, 0.5)
        oval(cx, cy, w * 0.29, h * 0.29, shape === 'bolt' ? color : ink, white, 0.4)
        if (shape === 'flange') {
          for (let i = 0; i < 8; i++) {
            const angle = (tau * i) / 8
            oval(
              cx + Math.cos(angle) * w * 0.4,
              cy + Math.sin(angle) * h * 0.4,
              w * 0.034,
              h * 0.034,
              dark
            )
          }
        }
      } else if (shape === 'box' || shape === 'cube' || shape === 'vent' || shape === 'level') {
        if (!flat) {
          path(
            [
              [x, y],
              [x + depth, y - depth * 0.85],
              [x + w + depth, y - depth * 0.85],
              [x + w, y]
            ],
            shade(color, 0.4),
            edge,
            0.6
          )
          path(
            [
              [x + w, y],
              [x + w + depth, y - depth * 0.85],
              [x + w + depth, y + h - depth * 0.85],
              [x + w, y + h]
            ],
            shade(color, -0.35),
            edge,
            0.6
          )
        }
        box(
          x,
          y,
          w,
          h,
          0,
          v2 ? grad(x, y, w, h, shade(color, 0.26), color, shade(color, -0.15)) : color,
          edge,
          0.8
        )
        if (shape === 'vent')
          for (let j = 1; j <= 6; j++) box(x + w * 0.1, y + (j * h) / 8, w * 0.8, h * 0.06, 0, edge)
        if (shape === 'level') {
          const height = h * pct
          box(x, y + h - height, w, height, 0, device.waterColor || t)
          if (height > 1)
            path(
              [
                [x, y + h - height],
                [cx, y + h - height + Math.sin((ph.wave ?? 0) * tau)],
                [x + w, y + h - height]
              ],
              null,
              white,
              1
            )
        }
      } else if (shape === 'cylinder') {
        box(
          x,
          y,
          w,
          h,
          1,
          grad(x, 0, w, 0, shade(color, -0.25), color, shade(color, 0.5), shade(color, -0.35)),
          edge,
          0.7
        )
        if (!flat) oval(cx, y, w / 2, depth * 0.4, shade(color, 0.35), edge, 0.7)
      } else {
        c.save()
        c.translate(cx, cy)
        c.scale(w / 2, h / 2)
        let fill = color
        if (shape === 'switch') fill = device.activeState === false ? steel : '#0aca99'
        if (shape === 'alarm') fill = device.alertState ? '#ee623c' : '#0aca99'
        if (shape === 'heat') fill = device.heat ? '#ed853d' : steel
        if (v2 && (shape === 'disc' || shape === 'rotor'))
          fill = grad(-1, -1, 1.5, 2, shade(fill, 0.65), fill, shade(fill, -0.48))
        oval(0, 0, 1, 1, fill, edge, 0.09)
        if (shape === 'rotor') {
          c.rotate((ph.spin ?? 0) * tau)
          for (let i = 0; i < 6; i++) {
            c.rotate(tau / 6)
            if (v2) {
              c.beginPath()
              c.moveTo(0, 0)
              c.quadraticCurveTo(-0.74, -0.64, 0, -0.85)
              c.quadraticCurveTo(0.52, -0.78, 0, 0)
              paint(grad(0, -0.85, 0, 0.85, white, steel, shade(t, -0.4)), ink, 0.025)
              continue
            }
            path(
              [
                [0, 0.08],
                [0.37, 0.22],
                [0.8, 0.08],
                [0.76, -0.35],
                [0.25, -0.2]
              ],
              edge
            )
          }
          oval(0, 0, 0.2, 0.2, steel, dark, 0.06)
        } else if (shape === 'dial' || shape === 'valve') {
          c.rotate(
            shape === 'dial'
              ? (pct * 1.5 + 0.75) * Math.PI
              : ((device.opening ?? 50) * Math.PI) / 200
          )
          const needle = [
            [shape === 'dial' ? 0 : -0.8, 0],
            [0.8, 0]
          ]
          if (v2) path(needle, null, white, 0.26)
          path(needle, null, shape === 'dial' ? '#de5939' : dark, 0.17)
          if (v2) oval(0, 0, 0.13, 0.13, steel, ink, 0.05)
        }
        c.restore()
      }
    }
    c.restore()
    badge()
  }
  if (p.component) generated()
  else if (stage === 'basic') basicShape()
  else if (stage === 'duct') airSegment()
  else if (stage === 'direct')
    render({
      config,
      p,
      value,
      device,
      name,
      text,
      mid,
      H,
      t,
      fittingPorts,
      k,
      c,
      flat,
      dark,
      steel,
      white,
      paint,
      grad,
      shade,
      box,
      oval,
      badge,
      W,
      pct,
      ink,
      deepSteel,
      missing,
      on,
      path,
      ph,
      tau,
      alarm,
      state
    })
  else {
    c.save()
    // 设备轮廓位于外框内，接管延伸到机身下方。抵消设备缩放，保持与外部管线同宽。
    for (const id of new Set(
      nonPipeKinds.has(k) ? [] : p.connectedLines?.map((line) => line.anchor)
    )) {
      if (typeof id !== 'string') continue
      const left = id === 'left' || id.startsWith('primary')
      const side =
        left ||
        id === 'right' ||
        id.startsWith('secondary') ||
        (id === 'out2' && k === 'refillTank')
      const top = id === 'top' || id === 'return' || (id === 'out2' && k === 'waterActuator')
      if (!side && !top && id !== 'bottom' && id !== 'out2') continue
      let x = side ? (left ? 0 : W) : mid
      let y = side ? H / 2 : top ? 0 : H
      if (k === 'plateHX' && /^(primary|secondary)[01]$/.test(id)) {
        y += id.endsWith('0') ? -48 : 48
      } else if (id === 'out2') {
        if (side) y += 36
        else x += 28
      } else if (id === 'return') x += 42
      else if (k === 'chiller' && top && p.anchors?.some((a) => a.id === 'return')) x -= 42
      const port = p.portStyles?.find((a) => a.anchor === id)
      const endX = side ? mid : x
      const endY = side && k !== 'plateHX' ? y : H / 2
      const bend = side && k === 'plateHX' ? [[mid + (left ? -36 : 36), y]] : []
      c.save()
      if (port && p.showFlanges === false) {
        c.scale(W / p.width, H / p.height)
        const anchors = [[x, y], ...bend, [endX, endY]].map(([px, py]) => ({
          x: (px * p.width) / W,
          y: (py * p.height) / H
        }))
        pipe(c, { ...port, anchors }, true)
      } else {
        const metal = side
          ? grad(0, y - 5, 0, 10, dark, white, steel, dark)
          : grad(x - 5, 0, 10, 0, dark, white, steel, dark)
        const points = [[x, y], ...bend, [endX, endY]]
        path(points, null, dark, 10)
        path(points, null, metal, 8)
        if (p.showFlanges !== false) {
          c.translate(x, y)
          c.rotate(side ? (left ? 0 : Math.PI) : top ? Math.PI / 2 : -Math.PI / 2)
          box(2, -8, 5, 16, 1, grad(0, -8, 0, 16, dark, white, steel, dark), dark, 0.7)
        }
      }
      c.restore()
    }
    // 统一轴测坐标系。正面和侧面分别投影以保留检修门、百叶和法兰的深度。
    // 平面图以正视投影为主。光伏阵列、灯盘等以俯视投影保留分格。
    const plan =
      flat && ['solar', 'ceiling', 'tube', 'downlight', 'smoke', 'cassetteAc'].includes(k)
    if (ac) {
      const [w, d, h, gap] = ac
      const width = flat ? w : 0.87 * (w + d)
      const height = plan ? d : h + gap + (flat ? 0 : 0.405 * (w + d))
      const fit = Math.min((W - 14) / width, (H - 34) / height)
      c.translate(mid, (H - 22) / 2)
      c.scale(fit, fit)
      if (!plan) c.translate(0, (h - gap) / 2 - 35)
    } else {
      // 细长设备按高度缩放，宽门和站牌给轴测投影的屋檐留出上边距。
      const slim = ['stackLight', 'trafficSignal', 'breaker'].includes(k)
      const span = !flat && (k === 'shutter' || k === 'busStop') ? 168 : 134
      const scale = Math.min(W / (slim ? 102 : 168), (H - 22) / span)
      c.translate(mid, (H - 23) * (k === 'barrier' ? 0.79 : 0.54))
      if (k === 'barrier') c.scale(0.81, 0.81)
      c.scale(scale, scale)
    }
    const P = (x, y, z) =>
      flat ? [x, plan ? y : 35 - z] : [0.87 * (x - y), 35 + 0.405 * (x + y) - z]
    function cube(x, y, z, w, d, h, col) {
      if (flat) {
        box(x, plan ? y : 35 - z - h, w, plan ? d : h, 0, col, shade(col, -0.35), 1.25)
        return
      }
      const a = P(x, y, z + h),
        b = P(x + w, y, z + h),
        e = P(x + w, y + d, z + h),
        f = P(x, y + d, z + h)
      path(
        [f, e, P(x + w, y + d, z), P(x, y + d, z)],
        grad(f[0], f[1], w * 0.87, w * 0.4, shade(col, 0.15), shade(col, -0.06)),
        shade(col, -0.22),
        0.65
      )
      path([e, b, P(x + w, y, z), P(x + w, y + d, z)], shade(col, -0.31), shade(col, -0.39), 0.65)
      path(
        [a, b, e, f],
        grad(...a, 5, d, shade(col, 0.57), shade(col, 0.24)),
        shade(col, -0.04),
        0.65
      )
      path([f, e, b], null, 'rgba(255,255,255,.65)', 0.85)
    }
    function cyl(x, y, z, r, h, col) {
      if (flat) {
        if (plan) oval(x, y, r, r, col, dark, 1)
        else box(x - r, 35 - z - h, r * 2, h, Math.min(r / 3, h / 3), col, shade(col, -0.4), 1)
        return
      }
      const [a, b] = P(x, y, z + h),
        ry = r * 0.48
      oval(a, b + h, r, ry, shade(col, -0.34))
      const metal = grad(
        a - r,
        b,
        r * 2,
        0,
        shade(col, -0.18),
        shade(col, 0.42),
        col,
        shade(col, -0.39)
      )
      box(a - r, b, r * 2, h, 0, metal)
      oval(a, b + h - 0.7, r, ry, metal)
      oval(a, b, r, ry, shade(col, 0.42), shade(col, -0.15))
    }
    function plane(x, y, z, side, fn) {
      c.save()
      c.translate(...P(x, y, z))
      if (flat) {
        if (side === 'top' && !plan) c.scale(1, 0.36)
      } else if (side === 'top') c.transform(0.87, 0.405, -0.87, 0.405, 0, 0)
      else if (side === 'right') c.transform(0.87, -0.405, 0, 1, 0, 0)
      else c.transform(0.87, 0.405, 0, 1, 0, 0)
      fn()
      c.restore()
    }
    function rotor(r, active = true, blades = 6) {
      oval(0, 0, r, r, ink, white, 1.3)
      oval(0, 0, r * 0.9, r * 0.9, dark, steel, 0.7)
      c.save()
      c.rotate(active ? (ph.spin ?? 0) * tau : 0)
      for (let i = 0; i < blades; i++) {
        c.rotate(tau / blades)
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(-r * 0.68, -r * 0.76, 0, -r * 0.82)
        c.quadraticCurveTo(r * 0.54, -r * 0.78, 0, 0)
        paint((ac ? active : on) ? '#a9e1ed' : steel)
      }
      c.restore()
      oval(0, 0, r * 0.21, r * 0.21, steel, ink)
    }
    function vents(x, y, z, w, h, n = 9) {
      plane(x, y, z, 'front', () => {
        box(0, 0, w, h, 1, dark, white, 0.8)
        for (let i = 1; i <= n; i++)
          box(
            1,
            (i * h) / (n + 1),
            w - 2,
            (h / n) * (device.opening == null ? 0.42 : 0.9 - device.opening / 130),
            0,
            steel
          )
      })
    }
    function control(x, y, z) {
      plane(x, y, z, 'front', () => {
        box(0, 0, 13, 16, 1, ink, white, 0.7)
        box(2, 2, 9, 6, 1, on ? '#54eed1' : steel)
        oval(4, 12, 1.3, 1.3, '#fff')
        oval(9, 12, 1.3, 1.3, state)
      })
    }
    function barrel(x, y, z, len, r, col) {
      if (flat) {
        box(x, 35 - z - r, len, 2 * r, 3, col, shade(col, -0.4), 1.5)
        for (const offset of [0.1, 0.9])
          box(x + len * offset - 1, 35 - z - r, 2, r * 2, 0, shade(col, -0.3))
        return
      }
      const [a, b] = P(x, y, z)
      c.save()
      c.translate(a, b)
      c.transform(1, 0.465, 0, 1, 0, 0)
      const l = len * 0.87
      const g = grad(0, -r, 0, 2 * r, shade(col, 0.16), shade(col, 0.6), col, shade(col, -0.46))
      oval(0, 0, r * 0.56, r, g)
      box(0, -r, l, r * 2, 0, g)
      for (let i = 0; i < 3; i++) {
        const j = l * (0.1 + i * 0.4)
        box(j, -r, 2, 2 * r, 0, '#425e73')
        box(j + 2, -r, 1, 2 * r, 0, white)
      }
      oval(l, 0, r * 0.56, r, shade(col, -0.26), white, 1.2)
      oval(l, 0, r * 0.41, r * 0.76, shade(col, -0.1), ink, 0.8)
      c.restore()
    }
    const lamp = on
      ? shade(device.lightColor || t, ((device.brightness ?? 100) - 100) / 160)
      : '#94a6b6'
    function solarPanel(z) {
      cube(-52, -31, z, 104, 62, 5, steel)
      for (let i = -50; i < 49; i += 17)
        for (let j = -29; j < 29; j += 15) cube(i, j, z + 5, 16, 14, 1, t)
    }
    function chargeBar(w) {
      box(-w / 2, -7, w, 14, 2, ink, white)
      box(
        -w / 2 + 2,
        -5,
        (w - 4) * (device.charge != null ? device.charge / 100 : pct),
        10,
        1,
        '#5bddb5'
      )
    }
    const shadow = () => !flat && oval(1, 36, 67, 21, 'rgba(48,85,124,.12)')
    if (!nonPipeKinds.has(k)) shadow()
    // 立式机泵的法兰、散热筋与顶部叶轮共用同一轴线。
    function verticalPump(x, y, z, r, col, active = true) {
      cyl(x, y, z, r + 3, 5, dark)
      cyl(x, y, z + 5, r, 17, col)
      cyl(x, y, z + 22, r + 1, 3, steel)
      cyl(x, y, z + 25, r - 1, 23, col)
      for (let i = -2; i <= 2; i++) {
        const dx = (i * r) / 3
        const [a, b] = P(x, y, z + 45)
        box(a + dx, b + Math.sqrt(r * r - dx * dx) * 0.48, 1.5, 19, 0, shade(col, -0.3))
      }
      cyl(x, y, z + 48, r + 1, 4, col)
      plane(x, y, z + 53, 'top', () => rotor(r * 0.72, active))
    }
    function ripple(y) {
      if (ph.wave == null) return
      for (let j = 0; j < 3; j++) {
        const f = (ph.wave + j / 3) % 1
        oval(0, y, 8 + f * 26, 4 + f * 10, null, white, 1)
      }
    }
    // 设备在同一轴测坐标中建模。面板图案贴合正面，平面模式保留刻度和状态。
    function pedestal(width, height) {
      cube(-width / 2, -10, 0, width, 20, 5, dark)
      cyl(0, 0, 5, 4, height - 5, steel)
      cyl(0, 0, 5, 6, 9, t)
    }
    function airConditioner() {
      const [w, d, h] = ac
      const left = -w / 2,
        front = d / 2
      const shell = shade(t, 0.83),
        trim = shade(t, 0.48)
      const feedback = k === 'thermostat' ? device.activeState : device.air
      const running = feedback === undefined ? on : feedback === true
      const spinning = device.spin === undefined ? on : device.spin === true
      const mode = device.modeName === undefined ? '制冷' : device.modeName
      const colors = { 制冷: '#13b7e4', 制热: '#f48645', 除湿: '#9281ef', 送风: '#10b99c' }
      const accent = running ? (Object.hasOwn(colors, mode) ? colors[mode] : t) : '#8494a3'
      const face = (fn) => plane(left, front, h, 'front', fn)
      // 导风条沿各机型的实际送风方向移动。静态缩略图和减少动态效果模式保留风向。
      function breeze(x, y, width, length, count = 5, color = accent) {
        if (!running) return
        c.save()
        for (let i = 0; i < count; i++) {
          const pos = x + width * ((i + 0.5) / count)
          const f = ((ph.air ?? 0.18) * 2 + (i % 2) * 0.28) % 1
          const a = y + length * f * 0.52
          c.globalAlpha = opacity * (0.45 + 0.55 * Math.sin(f * Math.PI))
          path(
            [
              [pos, a],
              [pos, a + length * 0.42]
            ],
            null,
            color,
            2.5
          )
        }
        c.restore()
      }
      const opacity = c.globalAlpha
      function display(x, y, width, height) {
        box(x, y, width, height, 2, ink, white, 0.7)
        box(x + 2, y + 2, 2, height - 4, 1, accent)
        text(
          value + (missing ? '' : '°'),
          x + width / 2 + 2,
          y + height / 2,
          height * 0.78,
          running ? white : steel,
          'center',
          width - 7
        )
      }
      function slats(x, y, width, height, rows) {
        box(x, y, width, height, 1.8, ink)
        for (let i = 1; i <= rows; i++)
          box(x + 1.5, y + (height * i) / (rows + 1) - 0.6, width - 3, 1.2, 0.6, steel)
      }
      function fanGrille(radius) {
        rotor(radius, spinning, 4)
        for (const r of [0.46, 0.68, 0.89])
          oval(0, 0, r * radius, r * radius, null, 'rgba(20,47,68,.62)', 0.85)
        oval(0, 0, radius * 0.18, radius * 0.18, spinning ? t : steel, white, 0.9)
      }
      render({
        cube,
        left,
        front,
        w,
        h,
        trim,
        plane,
        box,
        grad,
        white,
        shell,
        t,
        ink,
        running,
        accent,
        display,
        breeze,
        d,
        dark,
        face,
        slats,
        cyl,
        flat,
        P,
        path,
        fanGrille,
        vents,
        spinning,
        steel,
        c,
        oval,
        shade,
        barrel,
        control,
        text,
        feedback,
        mode,
        value,
        missing
      })
    }
    if (ac) airConditioner()
    else
      render({
        barrel,
        t,
        steel,
        cyl,
        dark,
        plane,
        oval,
        white,
        box,
        ink,
        path,
        cube,
        deepSteel,
        metalCap,
        pct,
        c,
        P,
        device,
        control,
        on,
        rotor,
        grad,
        shade,
        ph,
        tau,
        ripple,
        vents,
        lamp,
        pedestal,
        verticalPump,
        state,
        missing,
        flat,
        orange,
        text,
        solarPanel,
        chargeBar,
        v,
        p,
        value,
        paint
      })
    if (device.valve != null || (k === 'valve' && device.opening != null)) {
      c.save()
      c.translate(0, -36)
      c.rotate(((device.opening ?? (device.valve ? 100 : 0)) * Math.PI) / 200)
      box(-16, -3, 32, 6, 3, white, dark)
      c.restore()
    }
    if (!ac && (ph.air != null || ph.spray != null)) {
      for (let i = 0; i < 12; i++) {
        const y = ((ph.air ?? ph.spray) + i * 0.27) % 1
        path(
          [
            [i * 6 - 36, 10 + y * 36],
            [i * 6 - 36, 17 + y * 36]
          ],
          null,
          '#2bbdea',
          2.4
        )
      }
    }
    if (ph.heat != null || ph.compressor != null) {
      const x = ph.heat ?? ph.compressor
      for (let j = 0; j < 3; j++)
        oval(
          -26 + ((x + j / 3) % 1) * 46,
          -15,
          4,
          4,
          ph.heat != null ? '#ff8657' : '#55ecdd',
          white
        )
    }
    if (device.charge != null && !['battery', 'batteryRack', 'storage'].includes(k)) chargeBar(44)
    if (ph.generation != null) {
      for (let j = 0; j < 3; j++)
        oval(-26 + ((ph.generation + j / 3) % 1) * 52, -3, 3, 3, '#57facd', ink)
    }
    if (ph.charging != null) {
      c.globalAlpha *= 0.6 + 0.4 * Math.cos(ph.charging * tau)
      text('ϟ', 0, -31, 26, '#ffdb47')
    }
    if (k === 'access' && device.unlock != null)
      text(device.unlock ? '已开' : '锁定', 0, -18, 12, white)
    if (ph.flash != null) {
      c.shadowColor = '#ff4238'
      c.shadowBlur = 14
      oval(
        0,
        -16,
        5 + 4 * Math.sin(ph.flash * tau),
        5 + 4 * Math.sin(ph.flash * tau),
        '#ff4a44',
        white
      )
    }
    c.restore()
    badge()
  }
  if (!hasBadge && device.indicator !== undefined && k !== 'lamp') {
    oval(W - 11, 11, 8, 8, white, '#c4d3e2')
    oval(W - 11, 11, 5, 5, state)
  }
  if (ph.halo != null) {
    c.globalAlpha *= 1 - ph.halo
    box(2, 2, W - 4, H - 4, 10, null, config('halo')?.color || t, 4)
  }
  c.restore()
  c.beginPath()
}
function pipe(c, p, extension = false) {
  if (p.deviceState?.visible === false) return
  const pts = p.anchors
  if (!pts?.length) return
  c.save()
  c.lineCap = extension === true ? 'butt' : 'round'
  c.lineJoin = 'round'
  c.globalAlpha *= (p.deviceState?.opacity ?? 100) / 100
  if (p.phases?.pulse != null)
    c.globalAlpha *=
      1 -
      ((p.linkages.find((r) => r.key === 'pulse')?.amount ?? 40) / 200) *
        (1 - Math.cos(2 * Math.PI * p.phases.pulse))
  const width = p.lineWidth || 5,
    clr =
      p.deviceState?.tint === null
        ? '#8a9aaa'
        : p.deviceState?.tint ||
          (p.live === null
            ? '#8a9aaa'
            : p.alarmEnabled && ((p.live ?? p.sample) >= p.high || (p.live ?? p.sample) <= p.low)
              ? '#d44735'
              : p.color || '#2c9ecb')
  function trace(offset, size, color) {
    c.beginPath()
    pts.forEach(({ x, y }, i) => (i ? c.lineTo(x, y + offset) : c.moveTo(x, y + offset)))
    c.strokeStyle = color
    c.lineWidth = size
    c.stroke()
  }
  trace(1, width + 1, shade(clr, -0.25))
  trace(0, width, clr)
  trace(-width * 0.21, width * 0.22, shade(clr, 0.48))
  if (p.phases?.flow != null) {
    c.setLineDash([8, 24])
    c.lineDashOffset = -32 * p.phases.flow
    trace(0, width * 0.42, '#e7fcff')
  }
  c.restore()
  c.beginPath()
}
export const penDefines = [
  ...Object.keys(catalog).map((type) => ({ type, draw })),
  { type: 'line', draw: pipe },
  { type: 'orthogonal', draw: pipe }
]
/**
 * @param {{width:number,height:number}} [component]
 * @param {string} [theme]
 */
export function thumbnail(canvas, type, flat = false, component, theme) {
  const cache = type + flat + JSON.stringify(component) + (theme ?? '')
  if (canvas.dataset.kind === cache) return
  canvas.dataset.kind = cache
  const c = canvas.getContext('2d')
  const [, nativeWidth, nativeHeight, unit, sample, tint] = catalog[type]
  const width = component?.width ?? (type === 'label' ? 70 : nativeWidth)
  const height = component?.height ?? nativeHeight
  canvas.width = 180
  canvas.height = 132
  const scale = Math.min(168 / width, 120 / height)
  c.translate((180 - width * scale) / 2, (132 - height * scale) / 2)
  c.scale(scale, scale)
  draw(c, {
    type,
    flat,
    component,
    x: 0,
    y: 0,
    width,
    height,
    unit,
    sample,
    tint: theme ?? tint,
    hideName: !!component,
    fontPx: type === 'label' ? 36 : undefined,
    name: type === 'label' ? 'Aa' : type === 'lamp' ? '运行' : ''
  })
}
