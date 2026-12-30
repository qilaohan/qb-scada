// 风力发电机
export default function draw({
  cyl,
  dark,
  path,
  grad,
  steel,
  white,
  barrel,
  t,
  c,
  ph,
  tau,
  shade,
  oval
}) {
  cyl(0, 0, 0, 19, 5, dark)
  path(
    [
      [-7, 32],
      [-3, -27],
      [3, -27],
      [7, 32]
    ],
    grad(-7, 0, 14, 0, steel, white, '#7c98b4'),
    steel
  )
  barrel(-16, 0, 61, 23, 8, t)
  c.save()
  c.translate(5, -23)
  c.rotate((ph.spin ?? 0) * tau)
  for (let i = 0; i < 3; i++) {
    c.rotate(tau / 3)
    path(
      [
        [-3, 0],
        [-6, -13],
        [0, -45],
        [4, -17],
        [2, 0]
      ],
      grad(-6, 0, 10, 0, steel, white, '#7eaccd'),
      shade(t, -0.09),
      1
    )
    path(
      [
        [-1, -37],
        [0, -45],
        [1, -37]
      ],
      '#ef6644'
    )
  }
  oval(0, 0, 7, 7, t, dark)
  oval(-1, -1, 4, 4, white)
  c.restore()
}
