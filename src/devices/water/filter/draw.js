// 过滤器
export default function draw({ cyl, dark, t, steel }) {
  const r = 29

  cyl(0, 0, 0, r + 3, 7, dark)
  cyl(0, 0, 7, r, 65, t)

  cyl(0, 0, 70, r + 1, 4, steel)

  cyl(0, 0, 33, r + 2, 4, dark)
  cyl(0, 0, 37, r, 32, t)
  cyl(0, 0, 74, 7, 9, t)
}
