// 分区底座
export default function draw({ path, y, mid, W, H, shade, t, metal }) {
  path(
    [
      [0, y - 4],
      [mid, 0],
      [W, y - 4],
      [W, y + 4],
      [mid, H],
      [0, y + 4]
    ],
    shade(t, -0.28)
  )
  path(
    [
      [0, y - 4],
      [mid, 0],
      [W, y - 4],
      [mid, H - 8]
    ],
    metal
  )
}
