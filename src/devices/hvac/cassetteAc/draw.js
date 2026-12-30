// 四面天井机
export default function draw({
  cube,
  left,
  front,
  w,
  d,
  h,
  shell,
  plane,
  box,
  white,
  trim,
  slats,
  c,
  ink,
  accent,
  breeze,
  oval,
  t
}) {
  cube(left, -front, 0, w, d, h, shell)
  plane(0, 0, h, 'top', () => {
    box(-45, -45, 90, 90, 6, white, trim)
    slats(-26, -26, 52, 52, 11)
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      box(-32, 31, 64, 8, 3, ink)
      box(-29, 33, 58, 2, 1, accent)
      breeze(-30, 39, 60, 9, 4)
    }
    oval(37, -36, 3, 3, t)
  })
}
