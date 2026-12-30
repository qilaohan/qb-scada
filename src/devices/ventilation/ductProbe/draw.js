// 温湿度探头
export default function draw({ w, h, box, grad, steel, white, metalCap, edge, sheet, t, oval }) {
  for (const [i, x] of [w * 0.25, w * 0.68].entries()) {
    const y = (i ? 0.72 : 0.52) * h
    box(x - 3, 6, 6, y, 2, grad(x - 3, 0, 6, 0, steel, white, '#7a9eb5'))
    box(x - 6, y - 10, 12, 25, 4, metalCap(x, y, 7), edge)
    for (let j = 0; j < 4; j++) box(x - 4, y - 5 + j * 4, 8, 2, 0, edge)
    sheet(x - 12, -9, 24, 13, 0.32, t)
    oval(x, -2, 2.8, 2.8, i ? '#62eece' : '#ffd488')
  }
}
