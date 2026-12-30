// 线性灯
export default function draw({ c, on, device, t, cube, dark, lamp }) {
  c.save()
  if (on) {
    c.shadowColor = device.lightColor || t
    c.shadowBlur = (device.brightness ?? 100) * 0.16
  }

  const d = 15
  cube(-53, -d / 2, 24, 106, d, 9, dark)
  cube(-50, -d / 2 + 3, 33, 100, d - 6, 3, lamp)

  c.restore()
}
