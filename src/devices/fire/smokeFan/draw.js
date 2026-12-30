// 排烟风机
export default function draw({ cube, dark, t, barrel, steel, plane, rotor }) {
  cube(-41, -26, 0, 82, 52, 6, dark)
  for (const x of [-31, 22]) cube(x, -17, 6, 7, 34, 16, t)
  barrel(-40, 0, 38, 78, 32, t)
  for (const x of [-42, 36]) barrel(x, 0, 38, 5, 35, steel)
  plane(41, 0, 38, 'right', () => rotor(30))
}
