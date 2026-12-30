// 筒灯
export default function draw({ c, on, device, t, cyl, steel, lamp }) {
  c.save()
  if (on) {
    c.shadowColor = device.lightColor || t
    c.shadowBlur = (device.brightness ?? 100) * 0.16
  }

  cyl(0, 0, 3, 43, 12, steel)
  cyl(0, 0, 15, 35, 5, lamp)

  c.restore()
}
