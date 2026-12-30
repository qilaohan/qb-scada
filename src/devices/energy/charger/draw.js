// 充电桩
export default function draw({ cube, dark, steel, t, control, path, plane, text }) {
  const w = 54,
    d = 34
  cube(-w / 2, -d / 2, 0, w, d, 8, dark)
  cube(-w / 2, -d / 2, 8, w, d, 79, steel)
  cube(-w / 2, -d / 2, 87, w, d, 4, t)
  control(-7, d / 2, 80)

  path(
    [
      [22, -23],
      [40, -15],
      [40, 41],
      [28, 44],
      [21, 26]
    ],
    null,
    dark,
    5
  )
  plane(0, d / 2, 45, 'front', () => text('ϟ', 0, 0, 28, t))
}
