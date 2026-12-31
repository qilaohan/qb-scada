// 肩、肘按固定臂长转动，腕部保持工具竖直。
export function arm(m, tool) {
  const {
    c,
    t,
    stroke,
    k,
    tau,
    flat,
    grad,
    shade,
    ink,
    white,
    gold,
    slate,
    alloy,
    chrome,
    solid,
    oval,
    box,
    paint,
    light,
    hazard
  } = m
  const color = gold
  function joint(x, y, r) {
    if (!flat) oval(x + 4, y - 3, r, r, shade(color, -0.46), ink)
    oval(x, y, r, r, grad(x - r, y - r, r, r * 2, '#ffe489', color, '#c65308'), '#984810')
    oval(x, y, r * 0.73, r * 0.73, chrome(x - r, y - r, 2 * r, 2 * r), ink)
    oval(x, y, r * 0.51, r * 0.51, grad(x, y - r, 0, r * 2, slate, ink), ink)
    oval(x, y, r * 0.3, r * 0.3, t, white, 0.8)
    for (let i = 0; i < 6; i++)
      oval(
        x + Math.cos((i * tau) / 6) * r * 0.62,
        y + Math.sin((i * tau) / 6) * r * 0.62,
        0.85,
        0.85,
        ink
      )
  }
  function link(x, y, angle, length, w) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    box(-3, -w * 0.5 - 3, length + 6, w + 4, 6, '#aa490d', ink)
    box(-4, -w / 2, length + 6, w, 6, grad(0, -w / 2, 0, w, '#ffdf82', gold, '#ef750c'), '#9c480d')
    box(12, -w * 0.28, length - 22, w * 0.54, 3, shade(color, -0.13), '#ffcb60')
    if (length > 42) {
      box(20, -w * 0.16, length - 35, w * 0.3, 2, ink)
      box(22, -w * 0.12, length - 41, 1.4, 0, alloy)
    }
    box(11, w / 2 - 1, length - 20, 3, 1, slate)
    c.restore()
    return [x + length * Math.cos(angle), y + length * Math.sin(angle)]
  }
  solid(12, 143, 82, 10, 19, slate)
  hazard(20, 145, 65)
  box(23, 126, 63, 17, 5, chrome(23, 0, 63, 0), ink)
  oval(54, 126, 32, 7, slate, ink)
  box(29, 106, 51, 21, 6, grad(29, 0, 51, 0, '#c15b0d', '#ffc144', gold, '#b84907'), ink)
  box(32, 119, 45, 5, 2, ink)
  box(42, 120, 24, 2, 1, light)
  solid(68, 86, 21, 27, 9, t)
  for (let i = 0; i < 4; i++) box(72 + i * 4, 89, 2, 16, 1, ink)
  // 焊枪沿焊缝水平走位，夹爪和吸盘垂直升降。用余弦定理反解肩、肘角。
  const weld = k === 'weldingRobot'
  const wrist = 0.55
  const dx = (weld ? 122 + 40 * stroke : 147) - 36 * Math.cos(wrist) - 54
  const dy = (weld ? 72 : 51 + 28 * stroke) - 36 * Math.sin(wrist) - 99
  const distance = Math.hypot(dx, dy)
  const angle =
    Math.atan2(dy, dx) - Math.acos((distance ** 2 + 65 ** 2 - 83 ** 2) / (130 * distance))
  const [x, y] = link(54, 99, angle, 65, 29)
  const [u, v] = link(x, y, Math.atan2(99 + dy - y, 54 + dx - x), 83, 22)
  const [a, b] = link(u, v, wrist, 36, 14)
  // 双层护套管线
  for (const [sw, col] of [
    [6, ink],
    [2, '#627d93']
  ]) {
    c.beginPath()
    c.moveTo(30, 108)
    c.bezierCurveTo(4, 81, 9, 14, x + 10, y - 19)
    c.bezierCurveTo(x + 43, 4, u + 6, v - 35, u + 6, v)
    paint(null, col, sw)
  }
  joint(54, 99, 20)
  joint(x, y, 16)
  joint(u, v, 13)
  joint(a, b, 9)
  box(a - 6, b + 7, 12, 8, 2, chrome(a - 6, 0, 12, 0), ink)
  tool(m, a, b + 15)
}
