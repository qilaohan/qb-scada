// 精密空调
export default function draw({
  cube,
  left,
  front,
  w,
  d,
  h,
  dark,
  face,
  box,
  shade,
  ink,
  steel,
  slats,
  t,
  display,
  breeze
}) {
  cube(left, -front, 0, w, d, h, dark)
  face(() => {
    for (const x of [3, 37]) {
      box(x, 3, 32, h - 9, 1, shade(ink, 0.12), steel, 0.7)
      slats(x + 3, 7, 26, 27, 7)
      slats(x + 3, 69, 26, 32, 8)
    }
    box(3, 37, 66, 4, 0, t)
    display(40, 45, 26, 15)
    box(28, 46, 3, 14, 1, steel)
    breeze(4, 73, 64, 26, 6)
  })
}
