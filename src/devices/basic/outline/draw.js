// 矩形边框
export default function draw({ y, mid, box, W, H, t }) {
  const radius = Math.min(10, y / 3, mid / 3)
  box(1, 1, W - 2, H - 2, radius, null, t, 1.8)
}
