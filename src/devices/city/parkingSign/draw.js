// 停车诱导屏
export default function draw({
  pedestal,
  cube,
  t,
  plane,
  text,
  white,
  box,
  deepSteel,
  value,
  missing,
  steel,
  v
}) {
  pedestal(48, 49)
  cube(-56, -6, 41, 112, 12, 40, t)
  plane(0, 6, 81, 'front', () => {
    text('P', -38, 21, 29, white)
    box(-21, 5, 72, 30, 2, deepSteel)
    text(value, 14, 21, 23, missing ? steel : v <= 0 ? '#ff785b' : '#6bffcf', 'center', 65)
  })
}
