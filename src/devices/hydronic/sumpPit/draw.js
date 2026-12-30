// 集水坑
export default function draw({
  device,
  t,
  grad,
  shade,
  cube,
  dark,
  steel,
  deepSteel,
  ripple,
  plane,
  box,
  white,
  pct,
  ph,
  path,
  tau
}) {
  const water = device.waterColor || t
  const fill = grad(-20, -30, 15, 62, shade(water, 0.54), water, shade(water, -0.32))

  const h = 41
  cube(-54, -31, 0, 108, 62, 6, dark)
  cube(-52, -28, 6, 104, 56, h, steel)
  cube(-54, -30, h + 6, 108, 60, 4, shade(t, -0.21))

  cube(-49, -25, h + 10, 98, 50, 1, deepSteel)
  cube(-46, -22, h + 11, 92, 44, 1, water)
  ripple(23 - h)

  plane(0, 28, h + 5, 'front', () => {
    box(-49, 0, 98, h - 2, 1, deepSteel, white)
    if (pct > 0) box(-48, (h - 4) * (1 - pct) + 1, 96, (h - 4) * pct, 0, fill)
    if (ph.wave != null)
      path(
        Array.from({ length: 47 }, (_, i) => [
          -46 + i * 2,
          2 + (h - 5) * (1 - pct) + Math.sin(i * 0.5 + ph.wave * tau) * 1.6
        ]),
        null,
        white,
        1
      )
    for (let i = -45; i <= 45; i += 15) box(i, 0, 2, h - 2, 0, steel)
  })
  for (let i = 0; i < 3; i++) cube(52, -22 + i * 19, 6, 2, 2, h, t)
}
