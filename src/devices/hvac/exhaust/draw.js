// 排风机
export default function draw({ cube, dark, t, steel, plane, rotor, vents }) {
  const w = 106,
    d = 54,
    h = 51
  for (const x of [-w / 2, w / 2 - 7])
    for (const y of [-d / 2, d / 2 - 7]) cube(x, y, 0, 7, 7, 10, dark)
  cube(-w / 2, -d / 2, 8, w, d, 5, t)
  cube(-w / 2, -d / 2, 13, w, d, h, steel)
  cube(-w / 2 - 1, -d / 2 - 1, 13 + h, w + 2, d + 2, 3, t)

  plane(0, d / 2, 38, 'front', () => rotor(24))
  vents(-50, d / 2, 59, 22, 41)
}
