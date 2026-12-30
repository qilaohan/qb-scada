// 电动卷帘门
export default function draw({
  cube,
  ink,
  steel,
  t,
  plane,
  missing,
  text,
  pct,
  box,
  shade,
  white
}) {
  cube(-55, -8, 10, 110, 16, 75, ink)
  cube(-59, -10, 7, 118, 20, 4, steel)
  for (const x of [-58, 50]) cube(x, -10, 10, 8, 20, 76, t)
  cube(-60, -12, 82, 120, 24, 12, t)
  plane(0, 9, 82, 'front', () => {
    if (missing) {
      text('—', 0, 34, 20, steel)
      return
    }
    const height = 67 * (1 - pct)
    if (height > 0) box(-50, 0, 100, height, 0, shade(t, 0.6))
    for (let y = 1; y < height; y += 6) box(-50, y, 100, 1, 0, shade(t, -0.2))
    box(-50, height, 100, 5, 0, t)
    box(-9, height, 18, 3, 1, white)
  })
}
