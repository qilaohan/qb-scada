// 自锁按钮
export default function draw({
  device,
  on,
  steel,
  t,
  oval,
  mid,
  dark,
  grad,
  white,
  ink,
  shade,
  flat,
  c,
  paint,
  path,
  badge
}) {
  const active = device.activeState === undefined ? on : device.activeState

  const y = 45,
    face = active == null ? steel : active ? '#0caa81' : t
  oval(mid, y + 3, 42, 42, dark)
  oval(mid, y, 42, 42, grad(8, 3, 72, 75, white, steel, dark, white), ink)
  oval(mid, y, 35, 35, ink, white)
  oval(mid, y, 31, 31, shade(face, -0.45))
  const lift = active || flat ? 0 : 5
  oval(
    mid,
    y - lift,
    30,
    30,
    grad(24, 15, 43, 54, shade(face, 0.45), face, shade(face, -0.22)),
    active ? '#93ffdc' : steel,
    2
  )
  c.beginPath()
  c.arc(mid, y - lift + 2, 13, -Math.PI / 3, (4 * Math.PI) / 3)
  paint(null, white, 4)
  path(
    [
      [mid, y - lift - 15],
      [mid, y - lift + 1]
    ],
    null,
    white,
    4
  )

  badge()
}
