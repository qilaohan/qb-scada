// 多联机外机
export default function draw({
  cube,
  left,
  front,
  w,
  d,
  dark,
  h,
  shell,
  t,
  flat,
  plane,
  slats,
  fanGrille,
  vents,
  face,
  box,
  trim,
  spinning,
  steel
}) {
  cube(left, -front, 0, w, d, 7, dark)
  cube(left, -front, 7, w, d, h - 10, shell)
  cube(left, -front, h - 3, w, d, 3, t)
  if (!flat) plane(w / 2, front, h - 7, 'right', () => slats(3, 0, d - 6, 79, 17))
  for (const x of [-23, 23]) {
    plane(x, 0, flat ? 85 : h, 'top', () => fanGrille(20))
    vents(x - 20, front, flat ? 71 : 90, 40, flat ? 34 : 53, flat ? 8 : 12)
  }
  face(() => {
    box(47, 3, 2, 88, 0, trim)
    box(5, 67, 86, 3, 1, t)
    for (const x of [7, 54]) {
      box(x, 74, 35, 14, 1, shell, trim)
      box(x + 4, 79, 10, 3, 1, spinning ? t : steel)
    }
  })
}
