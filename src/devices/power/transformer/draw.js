// 变压器
export default function draw({ cube, t, dark, cyl, steel }) {
  cube(-38, -24, 4, 76, 48, 42, t)
  cube(-40, -26, 46, 80, 52, 5, dark)
  for (const x of [-25, 22]) cyl(x, 0, 51, 7, 11, steel)
  for (let i = -35; i <= 35; i += 6) cube(i, 24, 6, 3, 5, 38, steel)
}
