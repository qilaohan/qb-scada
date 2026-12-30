// 球泡灯
export default function draw({
  c,
  on,
  device,
  t,
  cyl,
  steel,
  oval,
  grad,
  white,
  lamp,
  shade,
  dark
}) {
  c.save()
  if (on) {
    c.shadowColor = device.lightColor || t
    c.shadowBlur = (device.brightness ?? 100) * 0.16
  }

  cyl(0, 0, 1, 16, 24, steel)
  oval(0, -20, 32, 36, grad(-22, -42, 36, 60, white, lamp, shade(lamp, -0.25)), lamp)
  for (let i = 0; i < 4; i++) cyl(0, 0, i * 4, 17, 2, dark)

  c.restore()
}
