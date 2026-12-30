// 多联机内机
export default function draw({
  cube,
  left,
  front,
  w,
  d,
  h,
  trim,
  shell,
  flat,
  plane,
  slats,
  face,
  box,
  t,
  ink,
  accent,
  breeze
}) {
  cube(left + 5, -front + 4, 0, w - 10, d - 8, h - 4, trim)
  cube(left, -front, h - 5, w, d, 5, shell)
  if (!flat) plane(left + 7, -front + 6, h, 'top', () => slats(0, 0, w - 14, 26, 6))
  face(() => {
    box(0, 0, w, h, 3, shell, trim)
    if (flat) slats(6, 3, w - 25, 9, 2)
    box(w - 15, 5, 10, 3, 1, t)
    box(5, 14, w - 10, 10, 3, ink)
    box(7, 19, w - 14, 3, 1, accent)
    breeze(6, h + 2, w - 12, 17)
  })
}
