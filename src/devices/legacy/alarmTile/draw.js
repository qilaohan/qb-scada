// 报警状态
export default function draw({
  p,
  name,
  device,
  k,
  on,
  t,
  box,
  W,
  H,
  grad,
  shade,
  text,
  mid,
  oval
}) {
  const muted = '#a3c4d8',
    warn = '#ff8a51'
  const caption = p.hideName ? '' : name,
    font = p.fontPx || 15

  const fault = device.alertState === undefined ? k === 'alarmTile' && on : device.alertState

  const accent = k === 'alarmTile' && fault ? warn : t
  box(1, 1, W - 2, H - 2, 9, grad(0, 0, 0, H, '#15364a', '#0b2739'), shade(accent, -0.34), 1.3)
  text(caption, mid, 22, font, muted)

  box(16, 39, W - 32, 34, 6, shade(accent, -0.71))
  oval(mid - 27, 56, 5, 5, fault == null ? muted : accent)
  text(
    fault == null ? '—' : fault ? '报警' : '正常',
    mid + 8,
    56,
    18,
    fault == null ? muted : shade(accent, 0.39)
  )
}
