// 集水池
export default function draw({ cube, steel, pct, shade, device, t, ripple }) {
  cube(-50, -31, 0, 100, 62, 25, steel)
  cube(-46, -27, 25, 92, 54, 2 + pct * 28, shade(device.waterColor || t, 0.6 - pct * 0.6))
  ripple(8 - pct * 28)
}
