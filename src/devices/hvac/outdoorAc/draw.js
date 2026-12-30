// 分体外机
export default function draw(g) {
  const { left: x, front: y, w: width, d: depth, h: height, c, dark, shell, trim, t } = g
  for (const dx of [6, width - 20]) g.cube(x + dx, y - depth, 0, 14, depth, 5, dark)
  g.cube(x, y - depth, 5, width, depth, height - 5, shell)
  if (!g.flat)
    g.plane(x + width, y, height - 6, 'right', () => g.slats(4, 0, depth - 8, height - 18, 10))
  g.plane(x, y, height, 'front', () => {
    const r = (height - 12) / 2
    c.save()
    c.translate(r + 4, r + 3)
    g.fanGrille(r)
    c.restore()
    g.box(width - 24, 2, 1, height - 9, 0, trim)
    g.box(width - 20, 7, 16, 5, 1, t)
    g.slats(width - 20, height - 23, 16, 12, 3)
  })
}
