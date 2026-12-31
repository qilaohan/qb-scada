// 共用正面坐标，深度沿右上方投影。预留底部 26px 给可选名称。
export function machine(ctx, render) {
  const { c, flat, grad, path, box, oval, shade, white, device, ph, tau, badge } = ctx
  const ink = '#1a3044',
    slate = '#415b71',
    enamel = '#d7e4ed',
    alloy = '#9cb3c5',
    gold = '#ff981c'
  const phase = ph.spin ?? 0
  const stroke = (1 - Math.cos(tau * phase)) / 2
  const running = device.spin === undefined ? ctx.on : !!device.spin
  const light = device.alertState
    ? '#ff4838'
    : device.spin === null || ctx.missing
      ? alloy
      : running
        ? '#14edaf'
        : '#ffbf3f'
  const line = (points, color = ink, width = 1) => path(points, null, color, width)
  const chrome = (x, y, w, h) =>
    flat ? alloy : grad(x, y, w, h, slate, enamel, white, alloy, slate)
  function solid(x, y, w, h, d, color = enamel) {
    const r = x + w,
      b = y + h,
      z = d * 0.62
    const edge = shade(color, -0.4)
    if (!flat && d) {
      path(
        [
          [x, y],
          [x + d, y - z],
          [r + d, y - z],
          [r, y]
        ],
        grad(x, y, w, -z, shade(color, 0.36), shade(color, 0.76)),
        edge,
        0.8
      )
      path(
        [
          [r, y],
          [r + d, y - z],
          [r + d, b - z],
          [r, b]
        ],
        grad(r, y, d, h, shade(color, -0.23), shade(color, -0.48)),
        edge,
        0.8
      )
    }
    box(
      x,
      y,
      w,
      h,
      0.7,
      grad(x, y, w * 0.27, h, shade(color, 0.24), color, shade(color, -0.12)),
      edge,
      0.85
    )
    if (!flat)
      line(
        [
          [x + 1, y + 0.6],
          [r - 0.4, y + 0.6]
        ],
        shade(color, 0.74),
        0.9
      )
  }
  function bolts(x, y, w, h) {
    for (const a of [x, x + w])
      for (const b of [y, y + h]) {
        oval(a, b, 1.15, 1.15, ink)
        oval(a - 0.25, b - 0.3, 0.65, 0.65, white)
      }
  }
  function grille(x, y, w, n = 5) {
    for (let i = 0; i < n; i++) {
      box(x, y + i * 3, w, 1.6, 0.6, slate)
      line(
        [
          [x, y + i * 3 + 1.8],
          [x + w, y + i * 3 + 1.8]
        ],
        white,
        0.55
      )
    }
  }
  function hazard(x, y, w) {
    box(x, y, w, 6, 0, ink)
    for (let a = x + 1; a <= x + w - 8; a += 9)
      path(
        [
          [a, y + 6],
          [a + 4, y],
          [a + 8, y],
          [a + 4, y + 6]
        ],
        '#ffc633'
      )
  }
  function lamp(x, y) {
    box(x - 5, y - 3, 10, 4, 1, ink)
    box(x - 2, y - 12, 4, 10, 1, chrome(x - 2, 0, 4, 0))
    for (let j = 0; j < 3; j++) {
      const col = ['#ff4838', '#ffbf3f', '#14edaf'][j]
      const fill = col === light ? col : shade(col, -0.59)
      box(
        x - 4,
        y - 30 + j * 6,
        8,
        6,
        1,
        flat ? fill : grad(x - 4, 0, 8, 0, fill, shade(fill, 0.47), fill),
        ink,
        0.7
      )
    }
    box(x - 4, y - 32, 8, 2, 1, ink)
  }
  function consolePanel(x, y, w = 27) {
    solid(x, y, w, 38, 3, slate)
    box(x + 2, y + 3, w - 4, 17, 1, ink, alloy, 0.7)
    for (let i = 0; i < 5; i++) {
      const h = [5, 10, 7, 12, 8][i]
      box(x + 5 + (i * (w - 9)) / 5, y + 17 - h, (w - 10) / 7, h, 0.4, i === 3 ? light : '#50b8ec')
    }
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) box(x + 3 + i * 3.8, y + 24 + j * 4, 2.5, 2, 0.4, enamel)
    oval(x + w - 7, y + 28, 4, 4, gold, ink)
    oval(x + w - 7, y + 27, 2.8, 2.8, '#f43732', ink, 0.6)
    box(x + 3, y + 34, w - 6, 1, 0, alloy)
  }
  function carton(x, y, w = 37, h = 30, d = 16) {
    solid(x, y, w, h, d, '#dca15b')
    box(x + w * 0.42, y, w * 0.16, h, 0, '#f6ce8f')
    if (!flat)
      path(
        [
          [x + w * 0.42, y],
          [x + w * 0.42 + d, y - d * 0.62],
          [x + w * 0.58 + d, y - d * 0.62],
          [x + w * 0.58, y]
        ],
        '#ffe8bb'
      )
    box(x + 3, y + 4, w * 0.32, h * 0.34, 0.6, '#fff6df')
    for (let i = 0; i < 4; i++)
      box(x + 4 + i * w * 0.065, y + 5, i % 2 ? 0.65 : 1.2, h * 0.22, 0, ink)
    line(
      [
        [x + w * 0.7, y + h - 4],
        [x + w - 3, y + h - 4]
      ],
      '#885327',
      1.5
    )
  }
  function foot(x, y, w) {
    solid(x, y, w, 5, 6, ink)
    box(x + 3, y - 5, w - 6, 6, 0, chrome(x, 0, w, 0))
  }
  function wheel(x, y, r) {
    oval(x, y, r, r, grad(x, y - r, 0, r * 2, slate, ink, '#081321'), ink)
    oval(x, y, r * 0.67, r * 0.67, chrome(x - r, y - r, r * 2, r * 2), ink)
    oval(x, y, r * 0.35, r * 0.35, slate, white, 0.6)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5 + phase) * tau
      oval(x + Math.cos(a) * r * 0.48, y + Math.sin(a) * r * 0.48, 1, 1, ink)
    }
  }
  c.save()
  if (!flat) {
    c.transform(1, 0.083, 0, 0.94, 0, -4)
    oval(111, 147, 102, 10, '#163b5a18')
    oval(105, 147, 85, 6, '#163b5a19')
  }
  render({
    ...ctx,
    ink,
    slate,
    enamel,
    alloy,
    gold,
    phase,
    stroke,
    running,
    light,
    line,
    chrome,
    solid,
    bolts,
    grille,
    hazard,
    lamp,
    consolePanel,
    carton,
    foot,
    wheel
  })
  c.restore()
  if (device.alertState) {
    path(
      [
        [12, 2],
        [23, 21],
        [1, 21]
      ],
      '#d93a27',
      white,
      1.5
    )
    box(11, 9, 2, 6, 1, white)
    oval(12, 17.7, 1.2, 1.2, white)
  }
  badge()
}
