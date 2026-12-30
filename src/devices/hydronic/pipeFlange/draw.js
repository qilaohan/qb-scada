// 管道法兰
export default function draw({ H, grad, dark, white, steel, shade, t, box, W, mid, oval, badge }) {
  const y = H / 2
  const tube = grad(0, y - 5, 0, 10, dark, white, steel, dark)
  const rim = grad(0, 1, 0, H - 2, dark, shade(t, 0.6), white, t, dark)
  box(0, y - 5, W, 10, 1, tube, dark, 0.7)
  box(mid - 2, 4, 4, H - 8, 0, dark)
  for (const x of [mid - 8, mid + 1]) {
    box(x, 1, 7, H - 2, 1.5, rim, dark, 0.8)
    for (const dy of [5, H - 5]) oval(x + 3.5, dy, 1.4, 1.4, steel, dark, 0.6)
  }
  badge()
}
