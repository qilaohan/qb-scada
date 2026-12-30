// 集水井
export default function draw({
  device,
  t,
  cyl,
  dark,
  steel,
  oval,
  ink,
  white,
  barrel,
  c,
  box,
  state,
  pct,
  grad,
  shade,
  ripple
}) {
  // 剖面井壁、双排水立管、带刻度的液位窗。
  const water = device.waterColor || t
  cyl(0, 0, 0, 48, 7, dark)
  cyl(0, 0, 7, 46, 53, steel)
  cyl(0, 0, 60, 50, 5, '#8198aa')
  oval(0, -30, 43, 20, ink, white, 1)
  for (const x of [-21, 21]) {
    cyl(x / 1.74, -x / 1.74, 47, 5, 36, steel)
    cyl(x / 1.74, -x / 1.74, 65, 7, 4, t)
    barrel(x / 1.74, -x / 1.74, 83, 16, 5, t)
  }
  c.save()
  box(-38, -26, 76, 57, 8, '#29445c', white, 1.3)
  c.clip()
  for (const x of [-21, 21]) {
    box(x - 3, -31, 6, 50, 2, steel)
    box(x - 9, 9, 18, 21, 4, dark, steel)
    oval(x, 13, 4, 4, state, white)
  }
  const surface = 29 - 48 * pct
  c.globalAlpha *= 0.8
  box(
    -39,
    surface,
    78,
    55,
    0,
    grad(0, surface, 0, 48, shade(water, 0.4), water, shade(water, -0.38))
  )
  ripple(surface + 4)
  for (let j = 0; j < 9; j++) box(-38, 25 - j * 5, j % 2 ? 4 : 8, 1, 0, white)
  c.restore()
}
