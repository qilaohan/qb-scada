import type { Scene, SymbolPen } from '../scene/scene'
import type { Interaction } from './runtime'
import type { Envelope } from '../scene/vault'
import { scene } from '../scene/scene'
import { penDefines, portStyles } from '../devices/symbols.js'
import { run, interaction } from './runtime'
import { unlockFile, maxFile } from '../scene/vault'
export { ventilationExample as sampleDrawing } from '../scene/templates'

export type RenderOptions = {
  password?: string
  connect?: boolean
  hostSources?: string[]
  flat?: boolean
  onStatus?: (missing: number, alarms: number) => void
  onAction?: (event: Interaction) => void
}
export async function render(
  root: HTMLElement,
  file: Scene | Envelope | string | Blob,
  options: RenderOptions = {}
) {
  if (file instanceof Blob) {
    if (file.size > maxFile) throw Error('图纸超过 8 MB')
    file = await file.text()
  }
  const raw = typeof file === 'string' ? JSON.parse(file) : file
  const drawing = scene(raw?.format ? await unlockFile(raw, options.password || '') : raw, true)
  const sources = drawing.sources!
  const hostSources = new Set(options.hostSources)
  for (const source of sources)
    if (source.type !== '模拟数据' && (!options.connect || source.blocked))
      hostSources.add(source.id)
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'width:100%;height:100%;display:block;min-width:0;min-height:0'
  canvas.setAttribute('aria-label', drawing.name)
  const ctx = canvas.getContext('2d')!
  root.replaceChildren(canvas)
  const pens = drawing.pens
  const byId = new Map(pens.map((p) => [p.id, p]))
  for (const p of pens) if (p.category !== 1) p.portStyles = portStyles(p, byId)
  const painters = new Map(penDefines.map((d) => [d.type, d.draw]))
  let flat = options.flat ?? drawing.paper?.flat ?? false,
    zoom = 1,
    dx = 0,
    dy = 0,
    frame = 0,
    closed = false
  const bounds = pens.map((p) => {
    const a = ((p.rotate ?? 0) * Math.PI) / 180,
      c = Math.abs(Math.cos(a)),
      s = Math.abs(Math.sin(a))
    const w = (p.width! * c + p.height! * s) / 2,
      h = (p.width! * s + p.height! * c) / 2,
      x = p.x! + p.width! / 2,
      y = p.y! + p.height! / 2
    return [x - w, y - h, x + w, y + h]
  })
  const left = Math.min(...bounds.map((p) => p[0])),
    top = Math.min(...bounds.map((p) => p[1]))
  const width = Math.max(1, Math.max(...bounds.map((p) => p[2])) - left),
    height = Math.max(1, Math.max(...bounds.map((p) => p[3])) - top)
  function paint() {
    frame = 0
    const w = root.clientWidth,
      h = root.clientHeight
    if (!w || !h || closed) return
    const dpi = Math.min(devicePixelRatio || 1, 3, 8192 / Math.max(w, h))
    if (canvas.width !== Math.round(w * dpi) || canvas.height !== Math.round(h * dpi)) {
      canvas.width = Math.round(w * dpi)
      canvas.height = Math.round(h * dpi)
    }
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0)
    ctx.fillStyle = drawing.paper!.background
    ctx.fillRect(0, 0, w, h)
    if (!pens.length) return
    zoom = Math.min(w / (width + 40), h / (height + 40))
    dx = (w - width * zoom) / 2 - left * zoom
    dy = (h - height * zoom) / 2 - top * zoom
    ctx.translate(dx, dy)
    ctx.scale(zoom, zoom)
    for (const p of pens) {
      ctx.save()
      if (p.category !== 1) {
        const x = p.x! + p.width! / 2,
          y = p.y! + p.height! / 2
        ctx.translate(x, y)
        ctx.rotate(((p.rotate || 0) * Math.PI) / 180)
        ctx.scale(p.flipX ? -1 : 1, p.flipY ? -1 : 1)
        ctx.translate(-x, -y)
        p.flat = flat
      }
      painters.get(p.type!)!(ctx, p)
      ctx.restore()
    }
  }
  const queue = () => {
    if (!frame && !closed) frame = requestAnimationFrame(paint)
  }
  const observer = new ResizeObserver(queue)
  observer.observe(root)
  function forward(p: SymbolPen, when: Interaction['when'], key: string, raw?: unknown) {
    const data = interaction(
      p,
      when,
      sources.find((s) => s.id === p.sourceId)
    )
    options.onAction?.({ ...data, key, attributeValue: raw })
  }
  function click(e: MouseEvent) {
    const x = (e.offsetX - dx) / zoom,
      y = (e.offsetY - dy) / zoom
    const when = e.type === 'click' ? 'click' : 'double'
    for (const p of [...pens].reverse()) {
      if (p.category === 1 || p.deviceState?.visible === false) continue
      const a = ((p.rotate || 0) * Math.PI) / 180,
        u = x - p.x! - p.width! / 2,
        v = y - p.y! - p.height! / 2
      if (
        Math.abs(u * Math.cos(a) + v * Math.sin(a)) > p.width! / 2 ||
        Math.abs(v * Math.cos(a) - u * Math.sin(a)) > p.height! / 2
      )
        continue
      const events =
        p.reactions?.filter((r) => r.enabled && r.when === when && r.action === 'host') || []
      events.forEach((r) => forward(p, when, r.message))
      if (events.length) return
    }
  }
  canvas.addEventListener('click', click)
  canvas.addEventListener('dblclick', click)
  let dispatch: (id: string, packet: unknown, device?: string) => void
  const stop = run(pens, sources, {
    hostSources,
    accept: (push) => {
      dispatch = push
    },
    status: () => {},
    count: (n, a) => options.onStatus?.(n, a),
    update: (changes) => {
      for (const patch of changes) Object.assign(byId.get(patch.id)!, patch)
      queue()
    },
    fire: (p, when, event, raw) => {
      if (event?.action === 'host') forward(p, when, event.message, raw)
    }
  })
  queue()
  return {
    push(id: string, packet: unknown, deviceId?: string) {
      if (!closed) dispatch(id, packet, deviceId)
    },
    setFlat(value: boolean) {
      flat = value
      queue()
    },
    destroy() {
      if (closed) return
      closed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      stop()
      canvas.removeEventListener('click', click)
      canvas.removeEventListener('dblclick', click)
      canvas.remove()
    }
  }
}
