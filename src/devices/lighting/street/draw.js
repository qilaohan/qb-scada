// 路灯
export default function draw({ c, on, device, t, cyl, dark, steel, cube, lamp }) {
  c.save()
  if (on) {
    c.shadowColor = device.lightColor || t
    c.shadowBlur = (device.brightness ?? 100) * 0.16
  }

  cyl(10, 0, 0, 12, 6, dark)
  cyl(10, 0, 6, 4, 86, steel)
  cube(-30, -3, 88, 42, 6, 5, dark)
  cube(-40, -9, 82, 28, 18, 6, lamp)

  c.restore()
}
