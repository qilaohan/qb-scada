// 智能井盖
export default function draw({ device, flat, oval, dark, steel, ink, c, grad, shade, t, path }) {
  const raised = device.alertState === true
  const ry = flat ? 1 : 0.49
  const y = flat ? 4 : 16
  oval(0, y + 3, 55, 55 * ry, dark)
  oval(0, y, 55, 55 * ry, steel, ink, 2)
  oval(0, y, 48, 48 * ry, ink)
  c.save()
  c.translate(raised ? 24 : 0, raised ? y - 17 : y)
  c.scale(1, ry)
  oval(0, 3, 47, 47, dark)
  oval(0, 0, 47, 47, grad(-37, -42, 72, 75, shade(t, 0.39), t, shade(t, -0.38)), ink)
  oval(0, 0, 41, 41, null, steel, 2)
  for (let i = -3; i <= 3; i++) {
    const x = 10 * i,
      edge = Math.sqrt(36 * 36 - x * x)
    path(
      [
        [x, -edge],
        [x, edge]
      ],
      null,
      shade(t, -0.38),
      3
    )
    path(
      [
        [-edge, x],
        [edge, x]
      ],
      null,
      shade(t, 0.39),
      2
    )
  }
  oval(0, 0, 12, 12, ink, steel, 2)
  oval(0, 0, 7, 7, device.alertState === null ? steel : raised ? '#ff573c' : '#49e3b0')
  c.restore()
}
