// 分集水器
export default function draw({ cube, dark, steel, barrel, t, cyl }) {
  cube(-53, -24, 0, 105, 48, 5, dark)
  for (const a of [-36, 30]) cube(a, -17, 5, 8, 38, 11, steel)

  barrel(-54, 0, 24, 108, 18, t)
  for (let i = -40; i <= 40; i += 20) {
    cyl(i, 0, 38, 4, 19, steel)
    cyl(i, 0, 56, 7, 3, t)
  }
}
