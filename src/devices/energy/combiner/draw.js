// 光伏汇流箱
export default function draw({ cube, steel, cyl, dark, t, plane, box, white, text }) {
  cube(-36, -13, 14, 72, 26, 55, steel)
  for (let x = -29; x < 32; x += 10) {
    cyl(x, 0, 2, 3, 14, dark)
    cyl(x, 0, 9, 4, 4, t)
  }

  cube(-36, 13, 14, 72, 3, 55, t)
  plane(0, 16, 63, 'front', () => {
    box(-28, 1, 56, 27, 2, dark)
    for (let x = -24; x < 24; x += 8) {
      box(x, 4, 6, 21, 1, white)
      box(x, 9, 6, 5, 0, t)
    }
    text('ϟ', 0, 38, 20, white)
  })
}
