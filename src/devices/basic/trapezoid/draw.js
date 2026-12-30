// 梯形
export default function draw({ path, W, H, t }) {
  path(
    [
      [24, 0],
      [W - 24, 0],
      [W, H],
      [0, H]
    ],
    t
  )
}
