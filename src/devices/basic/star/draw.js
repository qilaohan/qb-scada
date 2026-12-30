// 五角星
export default function draw({ path, polygon, t }) {
  path(polygon(10, -Math.PI / 2, true), t)
}
