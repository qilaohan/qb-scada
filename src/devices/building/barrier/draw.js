// 道闸
export default function draw({
  cube,
  dark,
  t,
  plane,
  box,
  shade,
  state,
  device,
  p,
  P,
  c,
  path,
  steel,
  white,
  oval
}) {
  cube(-59, -15, 0, 30, 30, 5, dark)
  cube(-56, -12, 5, 24, 24, 48, t)
  cube(-57, -13, 53, 26, 26, 5, dark)
  plane(-44, 12, 24, 'front', () => {
    box(-8, -8, 16, 21, 2, shade(t, -0.2))
    box(-5, -5, 10, 3, 1, state)
    for (let i = 0; i < 3; i++) box(-5, 2 + i * 3, 10, 1, 0, dark)
  })
  const lift = ((device.gateAngle != null ? device.gateAngle / 90 : (p.lift ?? 0)) * Math.PI) / 2
  const arm = (x, y, z) =>
    P(
      -42 + x * Math.cos(lift) - z * Math.sin(lift),
      y + 14,
      43 + x * Math.sin(lift) + z * Math.cos(lift)
    )
  c.save()
  if (device.gate === null) c.globalAlpha *= 0.38
  const strip = (x, w, color) => {
    const a = arm(x, 0, 4),
      b = arm(x + w, 0, 4)
    path([a, b, arm(x + w, -6, 4), arm(x, -6, 4)], shade(color, 0.25), steel, 0.5)
    path([a, b, arm(x + w, 0, -4), arm(x, 0, -4)], color, shade(color, -0.14), 0.5)
  }
  strip(0, 107, white)
  for (let i = 9; i < 105; i += 18) strip(i, 8, '#e44c3e')
  c.restore()
  oval(...arm(0, 0, 0), 7, 8, dark, steel)
  oval(...arm(0, 0, 0), 3, 4, steel)
}
