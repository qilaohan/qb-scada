// 交通信号灯
export default function draw({
  device,
  pedestal,
  cube,
  t,
  plane,
  box,
  ink,
  oval,
  shade,
  steel,
  path
}) {
  const signal =
    device.signalColor === undefined ? 'GREEN' : String(device.signalColor).trim().toUpperCase()
  const colors = [
    ['RED', '#ff4840'],
    ['YELLOW', '#ffbc22'],
    ['GREEN', '#29e58e']
  ]

  pedestal(38, 22)

  cube(-15, -8, 20, 30, 16, 76, t)
  plane(0, 8, 95, 'front', () => {
    box(-14, 0, 28, 74, 5, ink)
    colors.forEach(([code, color], i) => {
      const y = 14 + i * 23
      oval(0, y, 10, 10, signal === code ? color : shade(color, -0.78), steel, 0.9)
      if (signal === code) oval(-2, y - 3, 5, 3, shade(color, 0.51))
      path(
        [
          [-11, y - 5],
          [-7, y - 11],
          [7, y - 11],
          [11, y - 5]
        ],
        null,
        shade(ink, -0.5),
        3
      )
    })
  })
}
