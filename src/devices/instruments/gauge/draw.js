// 仪表盘
export default function draw({
  box,
  W,
  H,
  grad,
  white,
  pct,
  device,
  t,
  c,
  mid,
  paint,
  text,
  value,
  p,
  name
}) {
  box(1, 4, W - 2, H - 4, 9, '#c4d3e2')
  box(1, 1, W - 2, H - 5, 9, grad(0, 0, 0, H, white, '#f1f6fb'), '#bacddd')

  for (const [part, color] of [
    [1, '#d6e1eb'],
    [pct, device.scaleColor || t]
  ]) {
    c.beginPath()
    c.arc(mid, 66, 47, 0.82 * Math.PI, (0.82 + part * 1.36) * Math.PI)
    paint(null, color, 10)
  }
  text(value + p.unit, mid, 64, 21, t)
  text(name, mid, 104)
}
