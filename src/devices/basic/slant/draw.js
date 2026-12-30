// 平行四边形
export default function draw({ path, W, H, t }) {
  path(
    [
      [27, 0],
      [W, 0],
      [W - 27, H],
      [0, H]
    ],
    t
  )
}
