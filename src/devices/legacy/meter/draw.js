// 数值表
export default function draw({
  box,
  W,
  H,
  grad,
  white,
  t,
  text,
  missing,
  alarm,
  name,
  ink,
  value,
  p,
  state
}) {
  box(1, 4, W - 2, H - 4, 9, '#c4d3e2')
  box(1, 1, W - 2, H - 5, 9, grad(0, 0, 0, H, white, '#f1f6fb'), '#bacddd')

  box(12, 13, 4, 15, 1, t)
  text((missing ? '无数据 · ' : alarm ? '越限 · ' : '') + name, 23, 21, 14, ink, 'left', W - 40)
  text(value, 12, 49, p.fontPx || 26, alarm ? state : t, 'left', W - 77)
  text(p.unit, W - 13, 52, 14, '#57748f', 'right', 51)
}
