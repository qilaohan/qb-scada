// 虚线
export default function draw({ c, line, y, W, t }) {
  c.setLineDash([10, 10])
  line(
    [
      [2, y],
      [W - 2, y]
    ],
    t,
    4
  )
  c.setLineDash([])
}
