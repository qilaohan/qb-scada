// 漏水探测器
export default function draw({
  device,
  oval,
  t,
  cube,
  steel,
  barrel,
  dark,
  path,
  orange,
  cyl,
  state
}) {
  if (device.wet) oval(2, 32, 67, 23, 'rgba(62,180,248,.45)', t)
  cube(-36, -17, 6, 62, 34, 25, steel)
  cube(-36, -17, 31, 62, 34, 5, t)
  for (const y of [-9, 9]) barrel(26, y, 16, 23, 4, dark)
  path(
    [
      [-38, 2],
      [-54, -2],
      [-62, 21],
      [-30, 45],
      [26, 42],
      [44, 32]
    ],
    null,
    orange,
    4
  )
  cyl(-8, 0, 36, 6, 3, device.wet ? '#fa5849' : state)
}
