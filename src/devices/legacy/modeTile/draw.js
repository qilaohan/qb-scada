// 运行模式
export default function draw({ p, name, t, box, W, H, grad, shade, text, mid, device }) {
  const muted = '#a3c4d8'
  const caption = p.hideName ? '' : name,
    font = p.fontPx || 15

  const accent = t
  box(1, 1, W - 2, H - 2, 9, grad(0, 0, 0, H, '#15364a', '#0b2739'), shade(accent, -0.34), 1.3)
  text(caption, mid, 22, font, muted)

  const mode = device.modeName
  text(mode === null ? '—' : mode || '自动', mid, 56, 23, shade(t, 0.47), 'center', W - 14)
}
