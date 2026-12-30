// 空调挂机，多联机整组复用此机身并隐藏单机读数。
export default function draw(g, mini = false, z = 0) {
  const { left, front, w, d, h, trim, white, shell, t, ink, running, accent } = g
  g.cube(left, front - d, z + 2, w, d, h - 4, trim)
  g.plane(left, front, z + h, 'front', () => {
    g.box(0, 0, w, h, 5, g.grad(0, 0, 0, h, white, shell, trim), t, 0.9)
    g.box(5, 4, w - 10, 1.4, 0.7, white)
    g.box(5, h - 10, w - 10, 8, 3, ink)
    g.box(7, h - 7, w - 14, running ? 2 : 5, 1, running ? accent : trim)
    g.box(8, h - 16, 12, 2, 1, t)
    if (!mini) g.display(w - 33, 7, 26, 14)
    g.breeze(6, h + 2, w - 12, 17)
  })
}
