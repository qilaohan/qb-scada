// 补水泵
export default function draw({ cube, dark, steel, barrel, t, cyl, plane, rotor }) {
  cube(-53, -24, 0, 105, 48, 5, dark)
  for (const a of [-36, 30]) cube(a, -17, 5, 8, 38, 11, steel)

  barrel(-46, 1, 29, 51, 20, t)
  for (let i = -40; i < 0; i += 5) barrel(i, 0, 29, 2, 21, t)
  cube(-33, -6, 49, 21, 12, 8, steel)
  barrel(12, 0, 29, 26, 24, t)
  cyl(22, 0, 43, 8, 20, steel)
  cyl(22, 0, 61, 12, 4, t)
  plane(39, 0, 29, 'right', () => rotor(18))
}
