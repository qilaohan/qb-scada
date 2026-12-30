// 5G 基站
export default function draw({
  cube,
  steel,
  path,
  P,
  shade,
  t,
  cyl,
  dark,
  device,
  oval,
  ink,
  c,
  paint,
  ph
}) {
  cube(-23, -16, 0, 46, 32, 5, steel)
  for (const y of [-7, 7]) {
    for (const side of [-1, 1])
      path([P(17 * side, y, 5), P(2 * side, 0, 80)], null, shade(t, y > 0 ? 0 : -0.4), 4)
    for (let i = 0; i < 5; i++) {
      const x = 16 - i * 3,
        z = 9 + i * 13
      for (const side of [-1, 1])
        path([P(x * side, y, z), P((3 - x) * side, y, z + 13)], null, t, 1.6)
    }
  }
  cyl(0, 0, 63, 3, 37, dark)
  cube(-19, -3, 73, 38, 6, 4, t)
  for (const x of [-18, 10]) cube(x, -4, 66, 8, 8, 26, steel)
  const [x, y] = P(0, 0, 84)
  const transmitting = device.transmitting !== false && device.transmitting !== null
  oval(x, y - 16, 3, 3, transmitting ? '#10bd95' : steel, ink)
  if (transmitting)
    for (const side of [0, Math.PI])
      for (let i = 0; i < 3; i++) {
        c.beginPath()
        c.arc(x, y, 29 + 9 * i, side - 0.46, side + 0.46)
        paint(
          null,
          ph.transmitting == null || Math.floor(ph.transmitting * 3) === i ? t : shade(t, 0.64),
          3
        )
      }
}
