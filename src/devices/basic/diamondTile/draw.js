// 菱形
export default function draw({ path, y, mid, W, H, t }) {
  path(
    [
      [0, y],
      [mid, 0],
      [W, y],
      [mid, H]
    ],
    t
  )
}
