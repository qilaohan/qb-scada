// 冷热盘管
export default function draw({ w, box, h, grad, steel, device, shade, t, line, edge, highlight }) {
  for (let x = 12; x < w - 12; x += 4)
    box(x, 14, 2, h - 30, 0, grad(x, 14, 0, h, steel, '#497183', steel))
  const copper = device.activeState === false ? '#df7948' : shade(t, 0.08)
  for (let j = 0; j < 8; j++) {
    const y = 20 + (j * (h - 43)) / 7,
      x = j % 2 ? 21 : w - 22
    if (j < 7)
      line(
        [
          [x, y],
          [x, y + (h - 43) / 7]
        ],
        copper,
        7
      )
    line(
      [
        [20, y],
        [w - 21, y]
      ],
      shade(copper, -0.42),
      8
    )
    line(
      [
        [20, y - 1],
        [w - 21, y - 1]
      ],
      copper,
      5
    )
    line(
      [
        [20, y - 2],
        [w - 21, y - 2]
      ],
      shade(copper, 0.57),
      1.7
    )
  }
  for (const x of [w - 22, w - 12]) {
    box(x, 19, 7, h - 20, 3, grad(x, 0, 7, 0, '#893f27', '#ffc699', '#ac5730'))
    box(x - 2, h - 13, 11, 6, 1, steel, edge)
  }
  box(9, h - 8, ((w - 19) * (device.opening ?? 60)) / 100, 3, 1, highlight)
}
