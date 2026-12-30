// 方向箭头
export default function draw({ path, W, y, H, metal }) {
  path(
    [
      [1, 19],
      [W - 36, 19],
      [W - 36, 2],
      [W - 1, y],
      [W - 36, H - 2],
      [W - 36, H - 19],
      [1, H - 19]
    ],
    metal
  )
}
