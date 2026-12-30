// 半圆
export default function draw({ c, mid, H, tau, paint, t }) {
  c.beginPath()
  c.arc(mid, H, mid, Math.PI, tau)
  paint(t)
}
