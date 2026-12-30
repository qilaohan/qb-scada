// 双向箭头
export default function draw({ path, y, W, H, t }) {
  path(
    [
      [0, y],
      [30, 0],
      [30, 16],
      [W - 30, 16],
      [W - 30, 0],
      [W, y],
      [W - 30, H],
      [W - 30, 36],
      [30, 36],
      [30, H]
    ],
    t
  )
}
