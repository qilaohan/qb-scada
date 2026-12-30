// 折线
export default function draw({ line, H, W, t }) {
  line(
    [
      [3, 3],
      [3, H - 3],
      [W - 3, H - 3]
    ],
    t,
    6
  )
}
