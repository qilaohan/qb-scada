// 三角形
export default function draw({ path, mid, W, H, t }) {
  path(
    [
      [mid, 0],
      [W, H],
      [0, H]
    ],
    t
  )
}
