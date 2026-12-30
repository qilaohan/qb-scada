// 新风阀
export default function draw({
  h,
  device,
  path,
  w,
  grad,
  edge,
  highlight,
  dark,
  box,
  body,
  steel,
  sheet,
  t
}) {
  for (let i = 0; i < 7; i++) {
    const y = 13 + (i * (h - 26)) / 7
    const open = device.activeState !== false
    const rise = open ? 9 : 1
    path(
      [
        [10, y + rise],
        [w - 10, y + rise],
        [w - 17, y],
        [18, y]
      ],
      grad(0, y, 0, rise, edge, highlight),
      dark,
      0.8
    )
    box(
      10,
      y + rise,
      w - 20,
      open ? 4 : (h - 26) / 7,
      0,
      grad(0, y, 0, 12, highlight, body, steel),
      dark,
      0.6
    )
  }
  sheet(10, 14, 7, h - 29, 0.07, t)
  sheet(w - 15, 14, 6, h - 29, 0.07, t)
  sheet(w * 0.36, -13, 26, 11, 0.28, edge)
}
