// 智能垃圾桶
export default function draw({
  cyl,
  ink,
  cube,
  t,
  shade,
  steel,
  plane,
  box,
  deepSteel,
  missing,
  pct,
  dark,
  text
}) {
  for (const x of [-20, 20]) cyl(x, 0, 0, 6, 9, ink)
  cube(-28, -21, 8, 56, 42, 66, t)
  cube(-31, -24, 74, 62, 48, 7, shade(t, -0.28))
  cube(-13, -5, 81, 26, 10, 5, steel)
  plane(0, 21, 72, 'front', () => {
    box(-20, 2, 40, 9, 3, ink, steel)
    box(-16, 16, 32, 40, 3, deepSteel, steel)
    if (!missing)
      for (let j = 0; j < 6; j++) {
        box(-12, 48 - j * 5.7, 24, 4, 1, pct * 6 > j ? '#56f2b7' : dark)
      }
    else text('—', 0, 36, 14, steel)
  })
}
