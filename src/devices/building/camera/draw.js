// 监控摄像机
export default function draw({
  cyl,
  steel,
  dark,
  c,
  device,
  path,
  cube,
  white,
  plane,
  oval,
  ink,
  t
}) {
  cyl(0, 0, 1, 19, 8, steel)
  cyl(0, 0, 8, 5, 28, dark)
  c.translate(0, -8)
  c.rotate(((device.pan ?? 0) * Math.PI) / 180)
  c.translate(0, 8)
  if (device.view)
    path(
      [
        [18, -5],
        [75, 0],
        [55, 46]
      ],
      'rgba(20,155,238,.18)',
      '#42a7de'
    )
  cube(-42, -15, 36, 71, 30, 30, steel)
  cube(-46, -17, 66, 83, 34, 4, white)
  plane(30, 0, 51, 'right', () => {
    oval(0, 0, 14, 14, ink)
    oval(0, 0, 9, 9, t)
    oval(0, 0, 6, 6, dark)
    oval(2, -2, 3, 3, white)
  })
}
