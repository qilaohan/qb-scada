import drawWall from '../wallAc/draw.js'
import drawOutdoor from '../outdoorAc/draw.js'

// 一拖二示意。支管在机身后侧，整组共用一个运行反馈。
export default function draw(g) {
  const { P, path, dark, accent } = g
  for (const z of [30, 88]) {
    const points = [P(-40, 0, 32), P(6, 0, 32), P(6, 0, z), P(45, 0, z)]
    path(points, null, dark, 6)
    path(points, null, accent, 3)
  }
  drawOutdoor({ ...g, left: -112, front: 20, w: 90, d: 38, h: 63 })
  for (const z of [16, 74]) {
    drawWall({ ...g, left: 30, front: 12, w: 84, d: 24, h: 32 }, true, z)
  }
}
