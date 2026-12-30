// 胶囊形
export default function draw({ y, box, W, H, t }) {
  const radius = y
  box(1, 1, W - 2, H - 2, radius, t, null, 1.8)
}
