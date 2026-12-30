// 储能变流器
export default function draw({
  cube,
  dark,
  steel,
  t,
  plane,
  box,
  white,
  oval,
  state,
  orange,
  text,
  ink,
  vents
}) {
  cube(-34, -19, 0, 68, 38, 6, dark)
  cube(-33, -18, 6, 66, 36, 75, steel)
  cube(-34, -19, 81, 68, 38, 4, t)
  plane(0, 18, 76, 'front', () => {
    box(-27, 0, 54, 30, 2, dark, white, 0.6)
    box(-23, 4, 33, 21, 1, '#73cee6')
    for (let j = 0; j < 3; j++) oval(19, 7 + 7 * j, 2, 2, [state, orange, white][j])
    text('PCS', -6, 15, 10, ink)
  })
  vents(-26, 18, 38, 52, 26, 6)
}
