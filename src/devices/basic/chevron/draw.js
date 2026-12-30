// 导向箭头
export default function draw({ path, W, y, H, t }) {
  path(
    [
      [0, 0],
      [35, 0],
      [W, y],
      [35, H],
      [0, H],
      [39, y]
    ],
    t
  )
}
