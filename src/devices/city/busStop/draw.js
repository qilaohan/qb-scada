// 电子公交站牌
export default function draw({
  cube,
  steel,
  dark,
  t,
  plane,
  box,
  white,
  ink,
  oval,
  deepSteel,
  text,
  value,
  p
}) {
  cube(-54, -15, 5, 108, 30, 4, steel)
  for (const x of [-44, 39]) cube(x, -4, 9, 5, 8, 72, dark)
  cube(-51, -7, 36, 102, 14, 43, t)
  cube(-57, -17, 79, 114, 34, 5, steel)
  cube(-57, 16, 78, 114, 3, 6, t)
  cube(-32, -1, 19, 64, 14, 4, t)
  for (const x of [-26, 22]) cube(x, 1, 9, 4, 6, 10, dark)
  plane(0, 7, 79, 'front', () => {
    box(-43, 9, 22, 21, 3, white)
    box(-41, 12, 18, 10, 1, ink)
    for (const x of [-39, -25]) {
      oval(x, 26, 2, 2, t)
      box(x - 1, 30, 3, 3, 1, white)
    }
    box(-14, 6, 59, 31, 2, deepSteel)
    text(value, 5, 22, 21, '#ffce66', 'center', 32)
    text(p.unit || '', 32, 22, 12, white, 'center', 20)
  })
}
