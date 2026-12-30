// 水温表
export default function draw({
  barrel,
  t,
  steel,
  cyl,
  cube,
  plane,
  box,
  white,
  dark,
  pct,
  oval,
  ink
}) {
  barrel(-54, 0, 21, 108, 11, t)
  for (const x of [-52, 43]) barrel(x, 0, 21, 8, 17, steel)

  cyl(0, 0, 22, 7, 21, steel)
  cyl(0, 0, 37, 12, 5, t)
  cube(-13, -7, 40, 26, 14, 57, t)
  plane(0, 7, 95, 'front', () => {
    box(-11, 0, 22, 53, 2, white, dark)
    box(-6, 5, 6, 39, 3, steel)
    box(-6, 44 - 38 * pct, 6, 38 * pct, 2, '#e45632')
    oval(-3, 44, 5, 5, '#e45632')
    for (let i = 0; i <= 8; i++) box(3, 5 + 4.3 * i, i % 2 ? 4 : 7, 1.4, 0, ink)
  })
}
