// 分段进度条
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
  pct,
  dark,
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

  for (let i = 0; i < 16; i++) {
    const fraction = Math.max(0, Math.min(1, pct * 16 - i))
    box(15 + i * 7, 16, 5, 21, 1, dark)
    if (fraction && !missing) box(15 + i * 7, 16, 5 * fraction, 21, 1, shade(t, 0.66 - i / 40))
  }
  text(value + (missing ? '' : p.unit || ''), W - 16, 27, 17, white, 'right', 44)

  badge()
}
