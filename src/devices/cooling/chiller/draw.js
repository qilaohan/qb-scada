// 冷水机组
export default function draw({ cube, dark, steel, barrel, t, control, cyl }) {
  cube(-53, -24, 0, 105, 48, 5, dark)
  for (const a of [-36, 30]) cube(a, -17, 5, 8, 38, 11, steel)

  barrel(-50, -11, 28, 100, 16, steel)
  barrel(-50, 14, 24, 100, 15, t)
  cube(-28, -14, 40, 60, 27, 6, dark)
  barrel(-23, 1, 56, 43, 12, t)
  cube(-44, -13, 43, 19, 26, 23, '#cedde6')
  control(-41, 14, 64)
  for (const a of [27, 40]) {
    cyl(a, -9, 36, 5, 18, t)
    cyl(a, -9, 53, 7, 3, steel)
  }
  for (const a of [-44, 33]) {
    cyl(a, 17, 33, 5, 12, steel)
    cyl(a, 17, 44, 7, 3, t)
  }
}
