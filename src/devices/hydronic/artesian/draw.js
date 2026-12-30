// 自流井
export default function draw({
  device,
  t,
  grad,
  shade,
  cyl,
  dark,
  steel,
  oval,
  ink,
  white,
  ph,
  box,
  deepSteel,
  pct
}) {
  const water = device.waterColor || t
  const fill = grad(-20, -30, 15, 62, shade(water, 0.54), water, shade(water, -0.32))

  cyl(0, 0, 0, 44, 8, dark)
  cyl(0, 0, 8, 40, 52, steel)
  cyl(0, 0, 60, 45, 7, shade(t, -0.26))
  oval(0, -32, 37, 17, ink, white)
  oval(0, -31, 33, 14, fill)
  for (let j = 0; j < 2; j++) {
    const d = ((ph.wave ?? 0) + j * 0.5) % 1
    oval(0, -31, 9 + 20 * d, 4 + 8 * d, null, white, 0.9)
  }
  box(-7, -7, 14, 53, 4, deepSteel, white)
  box(-5, 44 - 49 * pct, 10, 49 * pct, 3, fill)
}
