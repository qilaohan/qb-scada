// 警示灯
export default function draw({ c, on, device, t, cyl, steel, lamp, white }) {
  c.save()
  if (on) {
    c.shadowColor = device.lightColor || t
    c.shadowBlur = (device.brightness ?? 100) * 0.16
  }

  cyl(0, 0, 3, 43, 12, steel)
  cyl(0, 0, 15, 35, 42, lamp)
  cyl(0, 0, 57, 12, 5, white)

  c.restore()
}
