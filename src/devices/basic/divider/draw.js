// 直线
export default function draw({ line, y, W, t, c }) {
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
