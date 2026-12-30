// 管道水表
export default function draw({ barrel, t, steel, cyl, dark, plane, oval, white, box, ink, path }) {
  barrel(-54, 0, 21, 108, 11, t)
  for (const x of [-52, 43]) barrel(x, 0, 21, 8, 17, steel)

  cyl(0, 0, 5, 26, 33, t)
  cyl(0, 0, 36, 29, 5, steel)
  cyl(0, 0, 41, 22, 10, t)

  cyl(0, 0, 51, 24, 5, dark)
  plane(0, 0, 57, 'top', () => {
    oval(0, 0, 18, 18, white, t, 2)
    box(-13, -7, 26, 8, 1, ink)
    for (let i = -10; i <= 10; i += 5) box(i, -6, 3, 6, 0, steel)
    oval(0, 8, 5, 5, t)
    path(
      [
        [0, 8],
        [3, 5]
      ],
      null,
      '#fa8453',
      2
    )
  })
}
