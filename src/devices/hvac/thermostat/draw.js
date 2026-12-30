// 空调温控器
export default function draw({
  cube,
  left,
  front,
  w,
  d,
  h,
  trim,
  face,
  box,
  shell,
  t,
  ink,
  oval,
  accent,
  text,
  feedback,
  running,
  mode,
  white,
  value,
  missing
}) {
  cube(left, -front, 2, w, d, h - 4, trim)
  face(() => {
    box(0, 0, w, h, 6, shell, t)
    box(5, 5, 70, 50, 4, ink)
    oval(14, 14, 3, 3, accent)
    text(feedback === null ? '—' : running ? mode || '—' : '关机', 46, 15, 10, white, 'center', 44)
    text(value + (missing ? '' : '°'), 40, 37, 26, white, 'center', 58)
    for (const [x, sign] of [
      [16, '−'],
      [64, '+']
    ])
      text(sign, x, 67, 16, t)
    oval(40, 67, 7, 7, t)
    oval(40, 67, 3, 3, accent)
  })
}
