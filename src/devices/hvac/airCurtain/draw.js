// 风幕机
export default function draw({
  cube,
  left,
  front,
  w,
  d,
  h,
  shell,
  face,
  slats,
  box,
  t,
  ink,
  breeze
}) {
  cube(left, -front, 0, w, d, h, shell)
  face(() => {
    slats(5, 4, w - 10, 16, 4)
    box(0, 23, w, 8, 1, t)
    box(5, 27, w - 10, 4, 1, ink)
    breeze(0, h + 1, w, 30, 12)
  })
}
