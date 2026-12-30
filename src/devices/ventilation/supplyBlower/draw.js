// 送风机
export default function draw({
  h,
  w,
  sheet,
  edge,
  t,
  flat,
  oval,
  shade,
  grad,
  white,
  deepSteel,
  highlight,
  c,
  ph,
  tau,
  paint,
  metalCap,
  dark,
  steel,
  box,
  device
}) {
  const r = Math.min((h - 29) / 2, w * 0.3)
  const x = r + 21,
    y = h / 2
  sheet(x - 40, h - 23, 86, 7, 0.42, edge)
  sheet(x - 4, 18, w - x - 22, 49, 0.21, t)
  for (let j = flat ? 0 : 6; j >= 0; j--)
    oval(x + j * 3, y - j * 1.7, r, r, shade(t, -0.18 + j * 0.05), shade(t, -0.38), 0.8)
  oval(x, y, r, r, grad(x - r, y - r, r * 2, r * 2, white, t, edge), edge)
  oval(x, y, r - 5, r - 5, deepSteel, highlight, 2)
  c.save()
  c.translate(x, y)
  c.rotate((ph.spin ?? 0) * tau)
  for (let j = 0; j < 11; j++) {
    c.rotate(tau / 11)
    c.beginPath()
    c.moveTo(-5, -9)
    c.quadraticCurveTo(r * 0.22, -r * 0.6, r * 0.58, -r * 0.58)
    c.lineTo(r * 0.33, -r * 0.76)
    c.quadraticCurveTo(-r * 0.28, -r * 0.63, -5, -9)
    paint(grad(-7, -r, 0, r, white, shade(t, 0.12)))
  }
  c.restore()
  oval(x, y, 13, 13, metalCap(x, y, 13), dark)
  oval(x, y, 6, 6, t, white)
  sheet(w - 62, 43, 47, 68, 0.18, steel)
  box(w - 57, 50, 37, 17, 2, deepSteel)
  for (let j = 0; j < 3; j++)
    oval(
      w - 51 + 12 * j,
      77,
      3,
      3,
      [device.spin === false ? steel : '#08c797', '#eb794a', '#fcce65'][j],
      dark,
      0.7
    )
  for (let j = 0; j < 4; j++) box(w - 54, 87 + 4 * j, 31, 1.7, 0, dark)
}
