// 空调柜机
export default function draw({
  cube,
  left,
  front,
  w,
  d,
  dark,
  h,
  shell,
  face,
  box,
  t,
  slats,
  breeze,
  display,
  trim
}) {
  cube(left, -front, 0, w, d, 6, dark)
  cube(left, -front, 6, w, d, h - 6, shell)
  face(() => {
    box(0, 0, w, 45, 2, t)
    slats(4, 5, w - 8, 30, 6)
    breeze(5, 12, w - 10, 21, 4)
    display(11, 39, 28, 15)
    slats(5, 88, w - 10, 30, 8)
    box(4, 58, 2, 25, 1, trim)
  })
}
