// 新风机组
export default function draw({ cube, dark, steel, t, vents, plane, rotor, control, barrel }) {
  cube(-52, -22, 0, 104, 44, 6, dark)
  cube(-52, -22, 6, 104, 44, 56, steel)
  cube(-53, -23, 62, 106, 46, 4, t)

  cube(-67, -12, 16, 15, 24, 30, t)
  cube(52, -12, 16, 15, 24, 30, t)
  vents(-46, 22, 56, 28, 42)

  plane(23, 22, 34, 'front', () => rotor(21))
  control(-11, 22, 53)
  for (const z of [13, 25]) barrel(52, 12, z, 8, 4, t)
}
