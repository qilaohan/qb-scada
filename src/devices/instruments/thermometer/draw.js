// 温度计
export default function draw({
  box,
  W,
  H,
  grad,
  white,
  steel,
  pct,
  device,
  t,
  oval,
  text,
  value,
  p,
  name,
  mid
}) {
  box(1, 4, W - 2, H - 4, 9, '#c4d3e2')
  box(1, 1, W - 2, H - 5, 9, grad(0, 0, 0, H, white, '#f1f6fb'), '#bacddd')

  box(16, 14, 10, 55, 5, '#dbe6ee', steel)
  box(18, 67 - pct * 52, 6, 52 * pct, 3, device.waterColor || t)
  oval(21, 69, 10, 10, t)
  text(value + p.unit, 74, 50, 20, t, 'center', 72)
  text(name, mid, 94)
}
