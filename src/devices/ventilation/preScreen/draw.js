// 初效滤网
export default function draw({
  box,
  w,
  h,
  shade,
  accent,
  grad,
  line,
  body,
  edge,
  highlight,
  oval,
  fault
}) {
  box(10, 14, w - 21, h - 30, 1, shade(accent, 0.76))
  for (let i = 0, n = 10; i < n; i++) {
    const step = (w - 22) / n,
      x = 11 + i * step
    box(
      x,
      15,
      step,
      h - 32,
      0,
      grad(x, 0, step, 0, shade(accent, -0.3), shade(accent, 0.83), shade(accent, 0.15))
    )
  }
  for (let y = 20; y < h - 16; y += 16)
    line(
      [
        [10, y],
        [w - 10, y]
      ],
      '#ffffffa0',
      1
    )
  for (const x of [9, w / 2, w - 12]) box(x, 12, 3, h - 26, 0, body, edge, 0.4)
  for (const x of [11, w / 2])
    line(
      [
        [x, 14],
        [x + w / 2 - 11, h - 16]
      ],
      highlight,
      2
    )
  oval(w - 16, 5, 3, 3, fault ? '#ff893a' : '#43dfbe', edge, 0.8)
}
