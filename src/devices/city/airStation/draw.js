// 空气监测站
export default function draw({
  pedestal,
  cube,
  shade,
  t,
  cyl,
  dark,
  steel,
  plane,
  box,
  deepSteel,
  text,
  value
}) {
  pedestal(51, 82)
  cube(-33, -13, 16, 66, 26, 50, shade(t, 0.7))
  cube(-35, -15, 65, 70, 30, 4, t)
  for (const x of [-20, 20]) {
    cyl(x, 0, 69, 3, 12, dark)
    for (let i = 0; i < 4; i++) cyl(x, 0, 78 + i * 4, 11, 3, steel)
    cyl(x, 0, 94, 11, 3, t)
  }
  plane(0, 13, 62, 'front', () => {
    box(-27, 0, 54, 33, 2, deepSteel)
    text('PM2.5', 0, 8, 10, steel)
    text(value, 0, 23, 17, '#6bffcf', 'center', 48)
    for (let i = 0; i < 7; i++) box(-24 + i * 7, 36, 4, 6, 1, dark)
  })
}
