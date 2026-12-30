// 水压表
export default function draw({
  barrel,
  t,
  steel,
  cyl,
  plane,
  oval,
  metalCap,
  dark,
  white,
  path,
  ink,
  pct
}) {
  barrel(-54, 0, 21, 108, 11, t)
  for (const x of [-52, 43]) barrel(x, 0, 21, 8, 17, steel)

  cyl(0, 0, 22, 7, 28, steel)
  cyl(0, 0, 34, 11, 6, t)
  for (let i = 0; i < 9; i++)
    plane(0, -i, 63, 'front', () => oval(0, 0, 30, 30, metalCap(0, 0, 30), dark))
  plane(0, 0, 63, 'front', () => {
    oval(0, 0, 29, 29, metalCap(0, 0, 30), dark)
    oval(0, 0, 25, 25, white, t, 3)
    for (let j = 0; j <= 14; j++) {
      const a = (0.75 + (1.5 * j) / 14) * Math.PI
      path(
        [
          [18 * Math.cos(a), 18 * Math.sin(a)],
          [22 * Math.cos(a), 22 * Math.sin(a)]
        ],
        null,
        j > 11 ? '#e47745' : ink,
        1.5
      )
    }
    const a = (0.75 + 1.5 * pct) * Math.PI
    path(
      [
        [0, 0],
        [17 * Math.cos(a), 17 * Math.sin(a)]
      ],
      null,
      '#d85838',
      2.5
    )
    oval(0, 0, 3, 3, ink)
  })
}
