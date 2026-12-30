// 三色灯塔
export default function draw({ device, pedestal, cyl, dark, shade, t }) {
  const signal =
    device.signalColor === undefined ? 'GREEN' : String(device.signalColor).trim().toUpperCase()
  const colors = [
    ['RED', '#ff4840'],
    ['YELLOW', '#ffbc22'],
    ['GREEN', '#29e58e']
  ]

  pedestal(38, 34)

  cyl(0, 0, 31, 17, 5, dark)
  for (let i = 2; i >= 0; i--) {
    const [code, color] = colors[i],
      z = 36 + (2 - i) * 19
    cyl(0, 0, z, 16, 17, signal === code ? color : shade(color, -0.64))
    if (signal === code) cyl(0, 0, z + 5, 16.5, 5, shade(color, 0.5))
    cyl(0, 0, z + 17, 16, 2, dark)
  }
  cyl(0, 0, 93, 17, 5, t)
}
