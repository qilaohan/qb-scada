// 八边形
export default function draw({ path, polygon, t }) {
  path(polygon(8, Math.PI / 8), t)
}
