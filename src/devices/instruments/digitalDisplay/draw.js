// 数显仪表
export default function draw({
  H,
  flat,
  box,
  W,
  ink,
  grad,
  shade,
  t,
  deepSteel,
  steel,
  missing,
  text,
  value,
  p,
  white,
  badge
}) {
  const h = H - 29
  if (!flat) box(2, 6, W - 4, h, 7, ink)
  box(2, 2, W - 4, h, 7, grad(0, 2, 0, h, shade(t, 0.48), t, shade(t, -0.25)), ink)
  box(9, 9, W - 18, h - 14, 4, deepSteel, steel)
  const glow = missing ? steel : '#6bffcf'

  text(value, W - 53, h / 2 + 4, 34, glow, 'right', W - 71)
  text(p.unit || '', W - 17, h / 2 + 10, 15, white, 'right', 31)

  badge()
}
