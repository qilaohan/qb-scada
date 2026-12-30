// 搅拌罐
export default function draw({
  cyl,
  dark,
  shade,
  t,
  missing,
  pct,
  device,
  steel,
  P,
  path,
  ink,
  ph,
  tau,
  flat,
  oval,
  white
}) {
  for (const x of [-24, 24]) cyl(x, 0, 0, 4, 23, dark)
  cyl(0, 0, 17, 36, 7, dark)
  cyl(0, 0, 24, 35, 51, shade(t, 0.75))
  if (!missing && pct > 0) cyl(0, 0, 24, 35, pct * 48, device.waterColor || t)
  cyl(0, 0, 75, 37, 5, steel)
  cyl(0, 0, 80, 12, 17, t)
  cyl(0, 0, 97, 13, 3, dark)
  const [cx, cy] = P(0, 0, 44)
  path(
    [
      [cx, cy - 34],
      [cx, cy + 4]
    ],
    null,
    ink,
    4
  )
  const angle = (ph.spin ?? 0) * tau
  for (let i = 0; i < 2; i++) {
    const a = angle + (i * Math.PI) / 2
    const x = 24 * Math.cos(a),
      y = (flat ? 4 : 10) * Math.sin(a)
    path(
      [
        [cx - x, cy - y],
        [cx + x, cy + y]
      ],
      null,
      ink,
      6
    )
    path(
      [
        [cx - x, cy - y - 1],
        [cx + x, cy + y - 1]
      ],
      null,
      steel,
      3
    )
  }
  oval(cx, cy, 5, 4, white, dark)
}
