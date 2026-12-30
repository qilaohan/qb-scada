// 空气源热泵
export default function draw({ cube, dark, steel, t, plane, rotor, control, barrel }) {
  cube(-52, -22, 0, 104, 44, 6, dark)
  cube(-52, -22, 6, 104, 44, 56, steel)
  cube(-53, -23, 62, 106, 46, 4, t)
  plane(-26, 22, 34, 'front', () => rotor(21))
  plane(23, 22, 34, 'front', () => rotor(21))
  control(-11, 22, 53)
  for (const z of [13, 25]) barrel(52, 12, z, 8, 4, t)
}
