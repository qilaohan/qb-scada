// 启停开关
export default function draw({
  p,
  name,
  device,
  on,
  t,
  box,
  W,
  H,
  grad,
  shade,
  text,
  mid,
  oval,
  white
}) {
  const muted = '#a3c4d8'
  const caption = p.hideName ? '' : name,
    font = p.fontPx || 15

  const active = device.activeState === undefined ? on : device.activeState

  const accent = t
  box(1, 1, W - 2, H - 2, 9, grad(0, 0, 0, H, '#15364a', '#0b2739'), shade(accent, -0.34), 1.3)
  text(caption, mid, 22, font, muted)

  box(mid - 48, 40, 96, 33, 17, active ? shade(t, -0.23) : '#42576b')
  oval(mid + (active ? 30 : -30), 56.5, 13, 13, white)
  text(
    active == null ? '—' : active ? '启动' : '停止',
    mid + (active ? -12 : 12),
    57,
    16,
    white,
    'center',
    52
  )
}
