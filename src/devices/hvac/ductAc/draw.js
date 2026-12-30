// 风管机
export default function draw({
  cube,
  left,
  front,
  w,
  d,
  h,
  steel,
  trim,
  flat,
  plane,
  box,
  shell,
  face,
  slats,
  breeze,
  t,
  oval,
  ink
}) {
  cube(left, -front, 3, w, d - 9, h - 3, steel)
  cube(left + 4, front - 10, 0, w - 8, 10, h - 4, trim)
  if (!flat)
    plane(left, -front, h, 'top', () => {
      for (const x of [6, 38, 70]) box(x, 6, 29, 44, 2, shell, trim)
    })
  face(() => {
    slats(8, 8, w - 16, 20, 4)
    for (const x of [32, 55, 78]) box(x, 8, 2, 20, 0, shell)
    breeze(7, h + 1, w - 14, 15, 7)
  })
  if (!flat)
    plane(w / 2, front - 14, h - 4, 'right', () => {
      box(0, 0, 36, 20, 2, t)
      for (const x of [8, 22]) oval(x, 10, 4, 4, '#cd905c', ink)
    })
}
