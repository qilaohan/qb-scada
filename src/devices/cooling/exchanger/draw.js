// 板式换热器
export default function draw({ cube, dark, t, steel, barrel }) {
  // 两侧端板夹紧换热片，四个进出水口位于固定端。
  cube(-45, -27, 0, 88, 54, 5, dark)
  cube(-41, -23, 5, 7, 46, 74, t)
  for (let x = -34; x < 30; x += 4) cube(x, -19, 10, 3, 38, 64, steel)
  cube(30, -24, 5, 7, 48, 74, t)
  for (const z of [15, 68]) {
    barrel(-44, 24, z, 85, 2, dark)
    for (const y of [-12, 12]) {
      barrel(37, y, z, 13, 6, steel)
      barrel(49, y, z, 3, 8, dark)
    }
  }
}
