// 潜污泵
export default function draw({
  cyl,
  dark,
  barrel,
  t,
  steel,
  verticalPump,
  path,
  plane,
  rotor,
  ink
}) {
  cyl(0, 0, 0, 31, 8, dark)
  barrel(0, 0, 14, 46, 11, t)
  barrel(41, 0, 14, 5, 16, steel)
  verticalPump(0, 0, 7, 23, t)
  cyl(0, 0, 59, 18, 10, t)
  path(
    [
      [-11, -39],
      [-11, -49],
      [10, -49],
      [10, -39]
    ],
    null,
    dark,
    4
  )
  plane(0, 0, 70, 'top', () => rotor(12))
  path(
    [
      [-14, -37],
      [-29, -42],
      [-42, -23],
      [-42, 14],
      [-54, 21]
    ],
    null,
    ink,
    3
  )
}
