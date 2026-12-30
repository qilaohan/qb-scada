// 增压泵
export default function draw({ cyl, dark, t, steel, cube, plane, rotor }) {
  const r = 19

  cyl(0, 0, 0, r + 3, 7, dark)
  cyl(0, 0, 7, r, 65, t)

  cyl(0, 0, 70, r + 1, 4, steel)

  for (let z = 14; z < 40; z += 6) cyl(0, 0, z, 21, 3, steel)
  cube(12, -7, 41, 17, 21, 21, dark)
  for (let i = -12; i <= 12; i += 6) cube(i, 15, 43, 2, 5, 24, t)
  cyl(0, 0, 74, 24, 13, t)
  plane(0, 0, 88, 'top', () => rotor(19))
}
