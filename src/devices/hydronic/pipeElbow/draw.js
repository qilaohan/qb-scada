// 90° 弯头
export default function draw({
  fittingPorts,
  k,
  c,
  flat,
  dark,
  steel,
  white,
  paint,
  grad,
  shade,
  t,
  box,
  oval,
  badge
}) {
  const [inlet, outlet] = fittingPorts[k]

  const r = 20
  const cx = outlet.x - r
  const cy = inlet.y + r
  // 沿弯曲半径分层绘制高光，让弯头和直管使用相同的金属截面。
  c.save()
  c.lineCap = 'butt'
  const bands = flat
    ? [
        [0, 12, dark],
        [0, 10, steel]
      ]
    : [
        [0, 12, dark],
        [0, 10, '#829cb2'],
        [-0.8, 8, steel],
        [-1.6, 5, '#dce9f2'],
        [-2.1, 2, white]
      ]
  for (const [offset, width, color] of bands) {
    c.beginPath()
    c.moveTo(inlet.x, inlet.y + offset)

    c.lineTo(cx, inlet.y + offset)
    c.arc(cx, cy, r - offset, -Math.PI / 2, 0)
    c.lineTo(outlet.x - offset, outlet.y)

    paint(null, color, width)
  }
  c.restore()
  for (const port of [inlet, outlet]) {
    c.save()
    c.translate(port.x, port.y)
    if (port === outlet) c.rotate(-Math.PI / 2)
    const rim = grad(0, -10, 0, 20, dark, steel, white, shade(t, 0.4), dark)
    box(7, -7, 6, 14, 1, grad(0, -7, 0, 14, dark, white, t, dark), dark, 0.7)
    box(3, -10, 6, 20, 1.3, rim, dark, 0.8)
    for (const y of [-7, 7]) oval(6, y, 1, 1, steel, dark, 0.5)
    c.restore()
  }
  badge()
}
