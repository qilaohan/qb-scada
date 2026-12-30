// 积水监测站
export default function draw({
  cube,
  dark,
  white,
  plane,
  box,
  t,
  orange,
  missing,
  pct,
  device,
  c,
  path,
  P,
  ink,
  text,
  value,
  p
}) {
  cube(-41, -21, 2, 82, 42, 4, dark)
  cube(-14, -4, 6, 28, 8, 88, white)
  plane(0, 4, 94, 'front', () => {
    for (let j = 0; j < 10; j++) {
      box(-13, j * 8, j % 2 ? 9 : 16, 3, 0, t)
      box(6, j * 8 + 4, 7, 3, 0, orange)
    }
  })
  cube(-19, -7, 93, 38, 14, 8, t)
  if (!missing && pct > 0) {
    const depth = 80 * pct,
      color = device.waterColor || t
    c.save()
    c.globalAlpha *= 0.72
    cube(-40, -19, 6, 80, 38, depth, color)
    c.restore()
    path([P(-40, 19, 6 + depth), P(40, 19, 6 + depth), P(40, -19, 6 + depth)], null, white, 2)
  }
  plane(12, 21, 38, 'front', () => {
    box(-24, -10, 48, 20, 2, ink)
    text(value + (missing ? '' : p.unit || ''), 0, 1, 13, white, 'center', 44)
  })
}
